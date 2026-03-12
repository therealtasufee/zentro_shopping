// =============================================
// ZENTRO AI ASSISTANT
// =============================================

class ZentroAI {
    constructor() {
        this.isOpen = false;
        this.isTyping = false;
        this.conversation = [];
        this.knowledgeBase = this.initKnowledgeBase();
        this.init();
    }

    init() {
        // Create AI Assistant HTML
        this.createHTML();
        this.bindEvents();
    }

    initKnowledgeBase() {
        return {
            greetings: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'good afternoon'],
            store: ['store', 'shop', 'location', 'address', 'where', 'tripura', 'dharmanagar', 'bishnupur'],
            products: ['product', 'item', 'buy', 'purchase', 'jewellery', 'jewelry', 'ring', 'necklace', 'bracelet', 'earring', 'bag', 'gym bag', 'dumbbell'],
            categories: ['category', 'type', 'kind', 'jewellery', 'gym bags', 'what do you sell'],
            price: ['price', 'cost', 'money', 'rupees', 'INR', 'expensive', 'cheap', 'affordable'],
            order: ['order', 'orders', 'purchase', 'ordered', 'buy'],
            shipping: ['shipping', 'delivery', 'deliver', 'ship', 'time', 'days', 'courier'],
            return: ['return', 'refund', 'exchange', 'money back'],
            contact: ['contact', 'phone', 'call', 'email', 'support', 'help'],
            payment: ['payment', 'pay', 'cod', 'cash', 'card', 'upi', 'online'],
            account: ['account', 'login', 'register', 'sign up', 'password', 'profile'],
            status: ['status', 'track', 'where is my order', 'order status'],
            hours: ['hours', 'open', 'time', '24/7', 'working hours'],
            rating: ['rating', 'review', 'star', '5 star', 'feedback'],
            thanks: ['thanks', 'thank you', 'appreciate', 'thx'],
            goodbye: ['bye', 'goodbye', 'see you', 'later', 'tc']
        };
    }

    createHTML() {
        const html = `
            <div class="ai-assistant">
                <div class="ai-chat-window" id="aiChatWindow">
                    <div class="ai-chat-header">
                        <div class="ai-chat-avatar">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="ai-chat-info">
                            <h3>Zentro AI Assistant</h3>
                            <p>Always here to help you</p>
                        </div>
                        <div class="ai-chat-status"></div>
                    </div>
                    <div class="ai-chat-messages" id="aiMessages">
                        <div class="ai-message bot">
                            <div class="ai-message-avatar">
                                <i class="fas fa-robot"></i>
                            </div>
                            <div class="ai-message-content">
                                <p>Hello! 👋 I'm <strong>Zentro AI</strong>, your shopping assistant.</p>
                                <p>How can I help you today?</p>
                                <div class="ai-quick-replies">
                                    <button class="ai-quick-reply" onclick="aiAssistant.handleQuickReply('products')">View Products</button>
                                    <button class="ai-quick-reply" onclick="aiAssistant.handleQuickReply('order')">Track Order</button>
                                    <button class="ai-quick-reply" onclick="aiAssistant.handleQuickReply('contact')">Contact Info</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="ai-chat-input">
                        <input type="text" id="aiInput" placeholder="Type your message...">
                        <button id="aiSendBtn"><i class="fas fa-paper-plane"></i></button>
                    </div>
                </div>
                <button class="ai-toggle-btn" id="aiToggleBtn">
                    <i class="fas fa-headset"></i>
                </button>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', html);
    }

    bindEvents() {
        const toggleBtn = document.getElementById('aiToggleBtn');
        const chatWindow = document.getElementById('aiChatWindow');
        const input = document.getElementById('aiInput');
        const sendBtn = document.getElementById('aiSendBtn');

        toggleBtn.addEventListener('click', () => this.toggle());
        
        sendBtn.addEventListener('click', () => this.sendMessage());
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    toggle() {
        this.isOpen = !this.isOpen;
        const toggleBtn = document.getElementById('aiToggleBtn');
        const chatWindow = document.getElementById('aiChatWindow');
        
        if (this.isOpen) {
            toggleBtn.classList.add('open');
            chatWindow.classList.add('active');
        } else {
            toggleBtn.classList.remove('open');
            chatWindow.classList.remove('active');
        }
    }

    handleQuickReply(type) {
        switch(type) {
            case 'products':
                this.sendMessage('Show me your products');
                break;
            case 'order':
                this.sendMessage('Track my order');
                break;
            case 'contact':
                this.sendMessage('Contact information');
                break;
            case 'catalog':
                this.sendMessage('Jewellery catalog');
                break;
            case 'gym':
                this.sendMessage('Gym bags');
                break;
            case 'shipping':
                this.sendMessage('Shipping details');
                break;
            case 'payment':
                this.sendMessage('Payment options');
                break;
        }
    }

    sendMessage(text) {
        const input = document.getElementById('aiInput');
        const message = text || input.value.trim();
        
        if (!message || this.isTyping) return;
        
        // Add user message
        this.addMessage(message, 'user');
        input.value = '';
        
        // Show typing indicator
        this.showTyping();
        
        // Process and respond
        setTimeout(() => {
            this.hideTyping();
            const response = this.getResponse(message);
            this.addMessage(response, 'bot');
        }, 1000 + Math.random() * 1000);
    }

    addMessage(text, sender) {
        const messagesContainer = document.getElementById('aiMessages');
        
        const messageHTML = `
            <div class="ai-message ${sender}">
                <div class="ai-message-avatar">
                    <i class="fas fa-${sender === 'bot' ? 'robot' : 'user'}"></i>
                </div>
                <div class="ai-message-content">
                    ${this.formatMessage(text)}
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    formatMessage(text) {
        // Convert newlines to paragraphs
        let formatted = text.split('\n').map(p => `<p>${p}</p>`).join('');
        
        // Add bold for keywords
        const keywords = ['Zentro Shopping', 'Bishnupur', 'Dharmanagar', 'Tripura', '24/7'];
        keywords.forEach(keyword => {
            formatted = formatted.replace(new RegExp(keyword, 'gi'), `<strong>${keyword}</strong>`);
        });
        
        return formatted;
    }

    showTyping() {
        this.isTyping = true;
        const messagesContainer = document.getElementById('aiMessages');
        
        const typingHTML = `
            <div class="ai-message bot" id="aiTyping">
                <div class="ai-message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="ai-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', typingHTML);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTyping() {
        this.isTyping = false;
        const typingElement = document.getElementById('aiTyping');
        if (typingElement) {
            typingElement.remove();
        }
    }

    getResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for greetings
        if (this.containsAny(lowerMessage, this.knowledgeBase.greetings)) {
            return `Hello! Welcome to <strong>Zentro Shopping</strong>! 🛒

I'm here to help you with:
• Finding products (Jewellery & Gym Bags)
• Order tracking and status
• Shipping information
• Payment methods
• And more!

What would you like to know?`;
        }

        // Store information
        if (this.containsAny(lowerMessage, this.knowledgeBase.store)) {
            return `📍 <strong>Zentro Shopping</strong> is located in:

<strong>Bishnupur, Dharmanagar, Tripura</strong>

We are a premium 24/7 jewellery and gym bag store committed to providing the best quality products to our customers.

Our store is open <strong>24 hours a day, 7 days a week</strong> to serve you!`;
        }

        // Products and categories
        if (this.containsAny(lowerMessage, this.knowledgeBase.products) || 
            this.containsAny(lowerMessage, this.knowledgeBase.categories)) {
            return `💎 At <strong>Zentro Shopping</strong>, we offer two main categories:

<strong>1. JEWELLERY</strong>
• Diamond & Gold jewellery
• Silver items
• Rings, necklaces, bracelets, earrings
• And more!

<strong>2. GYM BAGS</strong>
• Premium leather bags
• Travel duffels
• Yoga mat bags
• Sports backpacks

Would you like to view our complete catalog?`;
        }

        // Price inquiries
        if (this.containsAny(lowerMessage, this.knowledgeBase.price)) {
            return `💰 We offer products at various price points to suit every budget:

<strong>Jewellery:</strong> ₹3,000 - ₹30,000+
<strong>Gym Bags:</strong> ₹2,500 - ₹15,000

We also have regular discounts and sale offers! Check our products page for current pricing.`;
        }

        // Order inquiries
        if (this.containsAny(lowerMessage, this.knowledgeBase.order)) {
            return `📦 To check your order status:

1. <strong>Login</strong> to your account
2. Go to <strong>Dashboard</strong> → <strong>My Orders</strong>
3. View your order details and status

Or provide your order ID and I can help track it for you!`;
        }

        // Shipping
        if (this.containsAny(lowerMessage, this.knowledgeBase.shipping)) {
            return `🚚 <strong>Shipping Information:</strong>

• Free shipping on orders over <strong>₹999</strong>
• Standard shipping: ₹99 for orders below ₹999
• Delivery within 5-7 business days
• We ship across <strong>India</strong> including Tripura

Would you like to place an order?`;
        }

        // Returns
        if (this.containsAny(lowerMessage, this.knowledgeBase.return)) {
            return `🔄 <strong>Returns & Refunds Policy:</strong>

• 30-day return policy
• Items must be unused and in original packaging
• Easy refund process
• Contact our support for return assistance

We want you to be completely satisfied with your purchase!`;
        }

        // Contact
        if (this.containsAny(lowerMessage, this.knowledgeBase.contact)) {
            return `📞 <strong>Contact Zentro Shopping:</strong>

📍 Location: Bishnupur, Dharmanagar, Tripura
📞 Phone: +91 9876543210
📧 Email: contact@zentro.com

We're <strong>24/7</strong> available to assist you!`;
        }

        // Payment
        if (this.containsAny(lowerMessage, this.knowledgeBase.payment)) {
            return `💳 <strong>Payment Methods Available:</strong>

• <strong>COD</strong> (Cash on Delivery)
• <strong>Credit/Debit Card</strong>
• <strong>UPI</strong> (Google Pay, PhonePe, Paytm)
• <strong>Net Banking</strong>

All payments are 100% secure!`;
        }

        // Account
        if (this.containsAny(lowerMessage, this.knowledgeBase.account)) {
            return `👤 <strong>Account Services:</strong>

• <strong>Register:</strong> Create an account to track orders, save addresses, and get exclusive offers
• <strong>Login:</strong> Access your dashboard to manage orders
• <strong>Profile:</strong> Update your personal information and addresses

Would you like to login or create an account?`;
        }

        // Order status
        if (this.containsAny(lowerMessage, this.knowledgeBase.status)) {
            return `📋 <strong>Order Status Options:</strong>

• <strong>Pending</strong> - Order received, processing
• <strong>Processing</strong> - Preparing your order
• <strong>Shipped</strong> - On the way
• <strong>Delivered</strong> - Successfully delivered

Please login to your account to track your specific order!`;
        }

        // Hours
        if (this.containsAny(lowerMessage, this.knowledgeBase.hours)) {
            return `⏰ <strong>Zentro Shopping Hours:</strong>

We are open <strong>24 hours a day, 7 days a week!</strong>

You can shop online anytime at zentro.com

Our customer support is also available round the clock!`;
        }

        // Rating
        if (this.containsAny(lowerMessage, this.knowledgeBase.rating)) {
            return `⭐ <strong>Customer Satisfaction</strong>

We take pride in our <strong>5-star rating</strong>!

Our customers love us for:
• Premium quality products
• Excellent customer service
• Fast delivery
• Easy returns
• Authentic jewellery

Check out our reviews to see what customers say!`;
        }

        // Thanks
        if (this.containsAny(lowerMessage, this.knowledgeBase.thanks)) {
            return `You're welcome! 😊 

Is there anything else I can help you with today? I'm happy to assist!`;
        }

        // Goodbye
        if (this.containsAny(lowerMessage, this.knowledgeBase.goodbye)) {
            return `Goodbye! 👋 

Thank you for visiting <strong>Zentro Shopping</strong>!

Remember - Premium quality jewellery and gym bags at your doorstep. Shop now!

See you again soon! 😊`;
        }

        // Default response
        return `I understand you're asking about "<strong>${message}</strong>". 

Here are some things I can help you with:
• 🛍️ <strong>Products</strong> - Browse our jewellery and gym bags
• 📦 <strong>Orders</strong> - Track or manage your orders
• 🚚 <strong>Shipping</strong> - Delivery information
• 💳 <strong>Payment</strong> - Payment methods
• 📞 <strong>Contact</strong> - Store information
• ⭐ <strong>Rating</strong> - Our 5-star service

Please ask me anything or type "help" for assistance!`;
    }

    containsAny(text, keywords) {
        return keywords.some(keyword => text.includes(keyword));
    }
}

// Initialize AI Assistant
let aiAssistant;

document.addEventListener('DOMContentLoaded', () => {
    aiAssistant = new ZentroAI();
});

// Export for global use
window.aiAssistant = aiAssistant;

