// =============================================
// ZENTRO SHOPPING - MAIN JAVASCRIPT
// =============================================

// API Base URL
const API_BASE = '/api';

// App State
let state = {
  user: null,
  cart: [],
  products: [],
  categories: []
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  loadUserFromStorage();
  loadCartFromStorage();
  updateCartBadge();
  updateUserUI();
  initEventListeners();
  
  // Load products on home page
  if (document.getElementById('productsGrid')) {
    loadProducts();
    loadCategoryCounts();
  }
});

// =============================================
// EVENT LISTENERS
// =============================================

function initEventListeners() {
  // Header scroll
  window.addEventListener('scroll', handleScroll);
  
  // Cart button
  const cartBtn = document.getElementById('cartBtn');
  if (cartBtn) {
    cartBtn.addEventListener('click', openCart);
  }
  
  // Cart close
  const cartClose = document.getElementById('cartClose');
  const cartOverlay = document.getElementById('cartOverlay');
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  
  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }
  
  // Search
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSearch();
    });
  }
  
  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterProducts(btn.dataset.category);
    });
  });
  
  // Close modals on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeCheckout();
    }
  });
}

// Handle scroll
function handleScroll() {
  const header = document.getElementById('header');
  if (header) {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
}

// Toggle mobile menu
function toggleMobileMenu() {
  const navMenu = document.getElementById('navMenu');
  navMenu.classList.toggle('active');
}

// =============================================
// USER MANAGEMENT
// =============================================

function loadUserFromStorage() {
  const userData = localStorage.getItem('zentroUser');
  if (userData) {
    state.user = JSON.parse(userData);
  }
}

function saveUserToStorage() {
  localStorage.setItem('zentroUser', JSON.stringify(state.user));
}

function updateUserUI() {
  const loginBtn = document.getElementById('loginBtn');
  const userDropdown = document.getElementById('userDropdown');
  
  if (state.user) {
    if (loginBtn) {
      loginBtn.innerHTML = `<img src="${state.user.avatar || 'https://via.placeholder.com/40'}" alt="${state.user.name}" style="width:30px;height:30px;border-radius:50%;">`;
      loginBtn.href = 'dashboard.html';
    }
    if (userDropdown) {
      userDropdown.style.display = 'block';
    }
  } else {
    if (loginBtn) {
      loginBtn.innerHTML = '<i class="fas fa-user"></i>';
      loginBtn.href = 'login.html';
    }
    if (userDropdown) {
      userDropdown.style.display = 'none';
    }
  }
}

function logout() {
  state.user = null;
  localStorage.removeItem('zentroUser');
  localStorage.removeItem('zentroToken');
  updateUserUI();
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1000);
}

// =============================================
// CART MANAGEMENT
// =============================================

function loadCartFromStorage() {
  const cartData = localStorage.getItem('zentroCart');
  if (cartData) {
    state.cart = JSON.parse(cartData);
  }
}

function saveCartToStorage() {
  localStorage.setItem('zentroCart', JSON.stringify(state.cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
  }
}

function addToCart(product, quantity = 1) {
  const existingItem = state.cart.find(item => item._id === product._id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    state.cart.push({
      ...product,
      quantity
    });
  }
  
  saveCartToStorage();
  updateCartBadge();
  renderCart();
  showToast('Added to cart!', 'success');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(item => item._id !== productId);
  saveCartToStorage();
  updateCartBadge();
  renderCart();
  showToast('Removed from cart', 'success');
}

function updateQuantity(productId, change) {
  const item = state.cart.find(item => item._id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCartToStorage();
      renderCart();
      updateCartBadge();
    }
  }
}

function clearCart() {
  state.cart = [];
  saveCartToStorage();
  updateCartBadge();
  renderCart();
}

// Cart UI
function openCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) sidebar.classList.add('active');
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) sidebar.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const cartSubtotal = document.getElementById('cartSubtotal');
  
  if (!cartItems) return;
  
  if (state.cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <i class="fas fa-shopping-bag"></i>
        <h3>Your cart is empty</h3>
        <p>Add some products to get started</p>
      </div>
    `;
  } else {
    cartItems.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${item.images?.[0] || 'https://via.placeholder.com/80'}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-name">${item.name}</h4>
          <p class="cart-item-price">₹${formatPrice(item.price)}</p>
          <div class="cart-item-quantity">
            <button class="qty-btn" onclick="updateQuantity('${item._id}', -1)">
              <i class="fas fa-minus"></i>
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity('${item._id}', 1)">
              <i class="fas fa-plus"></i>
            </button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item._id}')">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');
  }
  
  // Update subtotal
  const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (cartSubtotal) {
    cartSubtotal.textContent = `₹${formatPrice(subtotal)}`;
  }
}

function proceedToCheckout() {
  if (state.cart.length === 0) {
    showToast('Your cart is empty!', 'error');
    return;
  }
  
  closeCart();
  
  // Check if user is logged in
  if (!state.user) {
    showToast('Please login to checkout', 'error');
    setTimeout(() => {
      window.location.href = 'login.html?redirect=checkout.html';
    }, 1500);
    return;
  }
  
  window.location.href = 'checkout.html';
}

// =============================================
// PRODUCTS
// =============================================

async function loadProducts(category = 'all', page = 1) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;
  
  productsGrid.innerHTML = `
    <div class="loading-spinner">
      <i class="fas fa-spinner fa-spin"></i>
      <p>Loading products...</p>
    </div>
  `;
  
  try {
    let url = `${API_BASE}/products?page=${page}&limit=12`;
    if (category && category !== 'all') {
      url += `&category=${category}`;
    }
    
    const response = await fetch(url);
    const data = await response.json();
    
    state.products = data.products || [];
    renderProducts(state.products);
  } catch (error) {
    console.error('Error loading products:', error);
    productsGrid.innerHTML = `
      <div class="no-products">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Failed to load products</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

function renderProducts(products) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;
  
  if (products.length === 0) {
    productsGrid.innerHTML = `
      <div class="no-products">
        <i class="fas fa-search"></i>
        <h3>No products found</h3>
        <p>Try a different category or search term</p>
      </div>
    `;
    return;
  }
  
  productsGrid.innerHTML = products.map(product => {
    const inCart = state.cart.find(item => item._id === product._id);
    return `
      <div class="product-card">
        <div class="product-image">
          <img src="${product.images?.[0] || 'https://via.placeholder.com/300'}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300'">
          ${product.badge ? `<span class="product-badge ${product.badge}">${product.badge}</span>` : ''}
          <div class="product-actions">
            <button class="product-action-btn" onclick="quickView('${product._id}')" title="Quick View">
              <i class="fas fa-eye"></i>
            </button>
            <button class="product-action-btn" onclick="toggleWishlist('${product._id}')" title="Add to Wishlist">
              <i class="fas fa-heart"></i>
            </button>
          </div>
        </div>
        <div class="product-info">
          <p class="product-category">${product.category}</p>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-rating">
            <span class="stars">${getStars(product.rating)}</span>
            <span class="rating-count">(${product.numReviews || 0})</span>
          </div>
          <div class="product-price">
            <span class="current-price">₹${formatPrice(product.price)}</span>
            ${product.originalPrice > product.price ? `<span class="original-price">₹${formatPrice(product.originalPrice)}</span>` : ''}
          </div>
          <button class="add-to-cart-btn ${inCart ? 'added' : ''}" onclick="handleAddToCart('${product._id}')">
            <i class="fas ${inCart ? 'fa-check' : 'fa-shopping-cart'}"></i>
            ${inCart ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function loadCategoryCounts() {
  try {
    const response = await fetch(`${API_BASE}/products/meta/categories`);
    const categories = await response.json();
    
    const jewelleryCount = document.getElementById('jewelleryCount');
    const gymBagsCount = document.getElementById('gymBagsCount');
    
    if (jewelleryCount) {
      const count = categories.find(c => c._id === 'jewellery')?.count || 0;
      jewelleryCount.textContent = `${count} Products`;
    }
    if (gymBagsCount) {
      const count = categories.find(c => c._id === 'gym-bags')?.count || 0;
      gymBagsCount.textContent = `${count} Products`;
    }
  } catch (error) {
    console.error('Error loading category counts:', error);
  }
}

function filterProducts(category) {
  loadProducts(category);
}

function handleAddToCart(productId) {
  const product = state.products.find(p => p._id === productId);
  if (product) {
    addToCart(product);
    renderProducts(state.products);
  }
}

function quickView(productId) {
  window.location.href = `product-detail.html?id=${productId}`;
}

function toggleWishlist(productId) {
  if (!state.user) {
    showToast('Please login to add wishlist', 'error');
    return;
  }
  showToast('Added to wishlist!', 'success');
}

// =============================================
// SEARCH
// =============================================

function handleSearch() {
  const searchInput = document.getElementById('searchInput');
  const query = searchInput?.value?.trim();
  
  if (query) {
    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
  }
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

function formatPrice(price) {
  return price.toLocaleString('en-IN');
}

function getStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  let stars = '';
  
  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars += '<i class="fas fa-star"></i>';
    } else if (i === fullStars && hasHalf) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    } else {
      stars += '<i class="far fa-star"></i>';
    }
  }
  
  return stars;
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  
  if (!toast || !toastMessage) return;
  
  toastMessage.textContent = message;
  toast.className = `toast show ${type}`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function subscribeNewsletter(e) {
  e.preventDefault();
  const email = e.target.querySelector('input').value;
  // Simulate newsletter subscription
  showToast('Thank you for subscribing!', 'success');
  e.target.reset();
  return false;
}

// =============================================
// API HELPERS
// =============================================

async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('zentroToken');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Export functions for global use
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.handleAddToCart = handleAddToCart;
window.quickView = quickView;
window.toggleWishlist = toggleWishlist;
window.handleSearch = handleSearch;
window.openCart = openCart;
window.closeCart = closeCart;
window.proceedToCheckout = proceedToCheckout;
window.logout = logout;
window.subscribeNewsletter = subscribeNewsletter;
window.toggleMobileMenu = toggleMobileMenu;

