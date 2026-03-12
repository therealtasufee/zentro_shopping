const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Product = require('./models/Product');

const sampleProducts = [
  // Jewellery Products
  {
    name: "Diamond Pendant Necklace",
    description: "Elegant diamond pendant necklace perfect for special occasions. Made with 18K white gold and certified diamonds.",
    price: 24999,
    originalPrice: 32999,
    category: "jewellery",
    stock: 25,
    rating: 4.9,
    numReviews: 156,
    badge: "best-seller",
    images: ["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400"],
    material: "18K White Gold",
    gemstone: "Diamond",
    weight: "5g"
  },
  {
    name: "Gold Plated Bracelet",
    description: "Beautiful gold plated bracelet with intricate design. Perfect for daily wear.",
    price: 6699,
    originalPrice: 8299,
    category: "jewellery",
    stock: 50,
    rating: 4.7,
    numReviews: 87,
    badge: null,
    images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400"],
    material: "Gold Plated",
    gemstone: null,
    weight: "15g"
  },
  {
    name: "Silver Earrings Set",
    description: "Elegant silver earrings set with multiple designs. Lightweight and comfortable.",
    price: 4999,
    originalPrice: 6699,
    category: "jewellery",
    stock: 75,
    rating: 4.6,
    numReviews: 72,
    badge: null,
    images: ["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400"],
    material: "Sterling Silver",
    gemstone: null,
    weight: "8g"
  },
  {
    name: "Ruby Stone Ring",
    description: "Premium ruby stone ring with elegant design. Perfect for engagements and special occasions.",
    price: 16599,
    originalPrice: 20999,
    category: "jewellery",
    stock: 15,
    rating: 4.9,
    numReviews: 45,
    badge: "premium",
    images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400"],
    material: "18K Gold",
    gemstone: "Ruby",
    weight: "6g"
  },
  {
    name: "Pearl Necklace",
    description: "Classic pearl necklace with genuine freshwater pearls. Timeless elegance.",
    price: 8999,
    originalPrice: 11999,
    category: "jewellery",
    stock: 30,
    rating: 4.8,
    numReviews: 64,
    badge: "popular",
    images: ["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400"],
    material: "Freshwater Pearl",
    gemstone: "Pearl",
    weight: "20g"
  },
  
  // Gym Bags Products
  {
    name: "Premium Leather Gym Bag",
    description: "High-quality leather gym bag with multiple compartments. Durable and stylish.",
    price: 7499,
    originalPrice: 10999,
    category: "gym-bags",
    stock: 40,
    rating: 4.8,
    numReviews: 98,
    badge: "sale",
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400"],
    size: "Medium",
    color: ["Black", "Brown"],
    features: ["Water resistant", "Multiple pockets", "Adjustable strap"]
  },
  {
    name: "Travel Duffel Bag",
    description: "Spacious travel duffel bag perfect for gym and weekend trips. High-quality material.",
    price: 9999,
    originalPrice: 12499,
    category: "gym-bags",
    stock: 35,
    rating: 4.8,
    numReviews: 134,
    badge: "popular",
    images: ["https://images.unsplash.com/photo-1553895449-6e58bcc0f5c7?w=400"],
    size: "Large",
    color: ["Black", "Navy", "Gray"],
    features: ["Durable", "Shoe compartment", "Wet pocket"]
  },
  {
    name: "Waterproof Gym Tote",
    description: "Modern waterproof gym tote bag. Perfect for yoga and gym workouts.",
    price: 5799,
    originalPrice: 7499,
    category: "gym-bags",
    stock: 60,
    rating: 4.7,
    numReviews: 112,
    badge: "new",
    images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400"],
    size: "Medium",
    color: ["Pink", "Black", "Purple"],
    features: ["Waterproof", "Laptop pocket", "Slim design"]
  },
  {
    name: "Yoga Mat Bag",
    description: "Convenient yoga mat bag with extra storage. Perfect for yoga enthusiasts.",
    price: 3299,
    originalPrice: 4599,
    category: "gym-bags",
    stock: 80,
    rating: 4.5,
    numReviews: 89,
    badge: "sale",
    images: ["https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400"],
    size: "One Size",
    color: ["Blue", "Green", "Purple"],
    features: ["Adjustable strap", "Extra pocket", "Breathable"]
  },
  {
    name: "Sports Backpack",
    description: "Professional sports backpack with laptop compartment. Ideal for gym and office.",
    price: 4599,
    originalPrice: 5999,
    category: "gym-bags",
    stock: 55,
    rating: 4.6,
    numReviews: 78,
    badge: null,
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400"],
    size: "Large",
    color: ["Black", "Blue", "Gray"],
    features: ["Laptop compartment", "USB port", "Anti-theft"]
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');
    
    // Insert new products
    await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${sampleProducts.length} products`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

seedProducts();

