// =============================================
// PRODUCTS PAGE JAVASCRIPT
// =============================================

// Current state
let currentPage = 1;
let currentCategory = 'all';
let currentSort = '-createdAt';
let totalPages = 1;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadUserFromStorage();
  loadCartFromStorage();
  updateCartBadge();
  updateUserUI();
  initEventListeners();
  
  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  currentCategory = urlParams.get('category') || 'all';
  
  // Update active category link
  updateActiveCategory();
  
  // Load products
  loadProducts();
});

// Initialize event listeners
function initEventListeners() {
  // Header scroll
  window.addEventListener('scroll', handleScroll);
  
  // Cart
  const cartBtn = document.getElementById('cartBtn');
  if (cartBtn) cartBtn.addEventListener('click', openCart);
  
  const cartClose = document.getElementById('cartClose');
  const cartOverlay = document.getElementById('cartOverlay');
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  
  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  
  // Search
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSearch();
    });
  }
}

// Update active category in sidebar
function updateActiveCategory() {
  const categoryLinks = document.querySelectorAll('.category-list a');
  categoryLinks.forEach(link => {
    const category = link.dataset.category;
    if (category === currentCategory || (currentCategory === 'all' && category === 'all')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
  
  // Update page header based on category
  const pageHeader = document.querySelector('.page-header h1');
  if (pageHeader) {
    if (currentCategory === 'jewellery') {
      pageHeader.textContent = 'Jewellery Collection';
    } else if (currentCategory === 'gym-bags') {
      pageHeader.textContent = 'Gym Bags Collection';
    } else {
      pageHeader.textContent = 'Our Products';
    }
  }
}

// Load products
async function loadProducts(page = 1) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;
  
  productsGrid.innerHTML = `
    <div class="loading-spinner" style="grid-column: 1/-1;">
      <i class="fas fa-spinner fa-spin"></i>
      <p>Loading products...</p>
    </div>
  `;
  
  try {
    let url = `${API_BASE}/products?page=${page}&limit=12&sort=${currentSort}`;
    
    if (currentCategory && currentCategory !== 'all') {
      url += `&category=${currentCategory}`;
    }
    
    // Check for search parameter
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    
    const response = await fetch(url);
    const data = await response.json();
    
    currentPage = page;
    totalPages = data.totalPages || 1;
    
    renderProducts(data.products || []);
    updateResultsCount(data.total || 0);
    renderPagination();
  } catch (error) {
    console.error('Error loading products:', error);
    productsGrid.innerHTML = `
      <div class="no-products" style="grid-column: 1/-1;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Failed to load products</h3>
        <p>Please try again later</p>
      </div>
    `;
  }
}

// Render products
function renderProducts(products) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;
  
  if (products.length === 0) {
    productsGrid.innerHTML = `
      <div class="no-products">
        <i class="fas fa-search"></i>
        <h3>No products found</h3>
        <p>Try a different category or search term</p>
        <a href="products.html" class="btn btn-primary" style="margin-top: 20px;">View All Products</a>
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
          ${product.badge ? `<span class="product-badge ${product.badge}">${getBadgeText(product.badge)}</span>` : ''}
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
          <p class="product-category">${product.category === 'gym-bags' ? 'Gym Bags' : 'Jewellery'}</p>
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

// Update results count
function updateResultsCount(total) {
  const resultsCount = document.getElementById('resultsCount');
  if (resultsCount) {
    resultsCount.textContent = `Showing ${total} products`;
  }
}

// Render pagination
function renderPagination() {
  const pagination = document.getElementById('pagination');
  if (!pagination) return;
  
  if (totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }
  
  let html = '';
  
  // Previous button
  html += `<button class="pagination-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
    <i class="fas fa-chevron-left"></i>
  </button>`;
  
  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      html += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      html += `<span>...</span>`;
    }
  }
  
  // Next button
  html += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
    <i class="fas fa-chevron-right"></i>
  </button>`;
  
  pagination.innerHTML = html;
}

// Go to page
function goToPage(page) {
  if (page < 1 || page > totalPages) return;
  loadProducts(page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Apply price filter
function applyPriceFilter() {
  const minPrice = document.getElementById('minPrice')?.value;
  const maxPrice = document.getElementById('maxPrice')?.value;
  
  let url = `products.html?category=${currentCategory}&sort=${currentSort}`;
  
  if (minPrice) url += `&minPrice=${minPrice}`;
  if (maxPrice) url += `&maxPrice=${maxPrice}`;
  
  window.location.href = url;
}

// Apply sort
function applySort() {
  const sortSelect = document.getElementById('sortSelect');
  currentSort = sortSelect?.value || '-createdAt';
  loadProducts(1);
}

// Get badge text
function getBadgeText(badge) {
  const badges = {
    'best-seller': 'Best Seller',
    'new': 'New',
    'sale': 'Sale',
    'popular': 'Popular',
    'premium': 'Premium'
  };
  return badges[badge] || badge;
}

// Handle add to cart
function handleAddToCart(productId) {
  const product = state.products.find(p => p._id === productId);
  if (product) {
    addToCart(product);
    renderProducts(state.products);
  }
}

// Quick view
function quickView(productId) {
  window.location.href = `product-detail.html?id=${productId}`;
}

// Toggle wishlist
function toggleWishlist(productId) {
  if (!state.user) {
    showToast('Please login to add to wishlist', 'error');
    return;
  }
  showToast('Added to wishlist!', 'success');
}

// Scroll handler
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

// Search
function handleSearch() {
  const searchInput = document.getElementById('searchInput');
  const query = searchInput?.value?.trim();
  
  if (query) {
    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
  }
}

// Mobile menu toggle
function toggleMobileMenu() {
  const navMenu = document.getElementById('navMenu');
  navMenu.classList.toggle('active');
}

// Export functions
window.goToPage = goToPage;
window.applyPriceFilter = applyPriceFilter;
window.applySort = applySort;

