const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, [
  body('orderItems').isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('shippingAddress.fullName').notEmpty().withMessage('Full name is required'),
  body('shippingAddress.phone').notEmpty().withMessage('Phone is required'),
  body('shippingAddress.address').notEmpty().withMessage('Address is required'),
  body('shippingAddress.city').notEmpty().withMessage('City is required'),
  body('shippingAddress.state').notEmpty().withMessage('State is required'),
  body('shippingAddress.zipCode').notEmpty().withMessage('ZIP code is required'),
  body('paymentMethod').isIn(['cod', 'online']).withMessage('Invalid payment method')
], validate, async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, notes, paymentStatus, paymentDetails } = req.body;

    // Calculate totals and validate products
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      
      if (!product.isActive) {
        return res.status(400).json({ message: `Product not available: ${product.name}` });
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for: ${product.name}` });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        price: product.price,
        quantity: item.quantity,
        total: itemTotal
      });
    }

    // Calculate shipping (free over ₹999)
    const shippingCost = subtotal >= 999 ? 0 : 99;
    
    // Calculate tax (18% GST)
    const tax = Math.round(subtotal * 0.18);
    
    // Calculate total
    const total = subtotal + shippingCost + tax;

    // Determine payment status
    let finalPaymentStatus = paymentStatus;
    if (!finalPaymentStatus) {
      finalPaymentStatus = paymentMethod === 'cod' ? 'pending' : 'paid';
    }

    // Create order
    const order = await Order.create({
      user: req.user._id,
      orderItems: orderItemsData,
      shippingAddress,
      paymentMethod,
      paymentStatus: finalPaymentStatus,
      paymentDetails: paymentDetails || {},
      orderStatus: 'pending',
      subtotal,
      tax,
      shippingCost,
      total,
      notes: notes || ''
    });

    // Update product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Get current user's orders
// @access  Private
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt');
    
    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders
// @desc    Get all orders (admin)
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status,
      paymentStatus,
      startDate,
      endDate 
    } = req.query;

    // Build query
    let queryObj = {};
    
    if (status) {
      queryObj.orderStatus = status;
    }
    
    if (paymentStatus) {
      queryObj.paymentStatus = paymentStatus;
    }
    
    if (startDate || endDate) {
      queryObj.createdAt = {};
      if (startDate) queryObj.createdAt.$gte = new Date(startDate);
      if (endDate) queryObj.createdAt.$lte = new Date(endDate);
    }

    // Count total
    const total = await Order.countDocuments(queryObj);

    // Get orders with pagination
    const orders = await Order.find(queryObj)
      .populate('user', 'name email phone')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin)
// @access  Private/Admin
router.put('/:id/status', protect, admin, [
  body('orderStatus').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid order status')
], validate, async (req, res) => {
  try {
    const { orderStatus, trackingNumber, shippingDate, deliveryDate, notes } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update fields
    if (orderStatus) order.orderStatus = orderStatus;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (shippingDate) order.shippingDate = shippingDate;
    if (deliveryDate) order.deliveryDate = deliveryDate;
    if (notes) order.notes = notes;

    // If cancelled, restore stock
    if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
    }

    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status (admin)
// @access  Private/Admin
router.put('/:id/payment', protect, admin, async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus;
    
    if (transactionId) {
      order.paymentDetails = {
        ...order.paymentDetails,
        transactionId,
        paymentDate: Date.now(),
        amount: order.total
      };
    }

    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/stats
// @desc    Get order statistics (admin)
// @access  Private/Admin
router.get('/meta/stats', protect, admin, async (req, res) => {
  try {
    const { period = '30days' } = req.query;
    
    let startDate = new Date();
    if (period === '7days') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === '30days') {
      startDate.setDate(startDate.getDate() - 30);
    } else if (period === '90days') {
      startDate.setDate(startDate.getDate() - 90);
    } else {
      startDate.setDate(startDate.getDate() - 365);
    }

    // Get orders in period
    const orders = await Order.find({
      createdAt: { $gte: startDate }
    });

    // Calculate statistics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter(o => o.orderStatus === 'pending').length;
    const processingOrders = orders.filter(o => o.orderStatus === 'processing').length;
    const shippedOrders = orders.filter(o => o.orderStatus === 'shipped').length;
    const deliveredOrders = orders.filter(o => o.orderStatus === 'delivered').length;
    const cancelledOrders = orders.filter(o => o.orderStatus === 'cancelled').length;

    // Revenue by day
    const revenueByDay = {};
    orders.forEach(order => {
      const day = order.createdAt.toISOString().split('T')[0];
      if (!revenueByDay[day]) {
        revenueByDay[day] = 0;
      }
      revenueByDay[day] += order.total;
    });

    // Top selling products
    const productSales = {};
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        if (!productSales[item.product]) {
          productSales[item.product] = { name: item.name, quantity: 0, revenue: 0 };
        }
        productSales[item.product].quantity += item.quantity;
        productSales[item.product].revenue += item.total;
      });
    });

    const topProducts = Object.entries(productSales)
      .map(([id, data]) => ({ product: id, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    res.json({
      totalOrders,
      totalRevenue,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      revenueByDay,
      topProducts
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

