require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Category, Meal, Order, Review } = require('../models');

const MEALS_DATA = [
  { name: 'Paneer Tikka Bowl', emoji: '🧆', description: 'Grilled paneer cubes marinated in spiced yogurt, served with mint chutney and brown rice.', price: 299, calories: 420, protein: 22, carbs: 38, fat: 14, isVegan: false, tags: ['North Indian', 'High Protein', 'Paneer'] },
  { name: 'Rajma Brown Rice', emoji: '🫘', description: 'Classic Punjabi kidney bean curry simmered with onion-tomato masala, served with brown rice.', price: 249, calories: 480, protein: 18, carbs: 72, fat: 8, isVegan: true, tags: ['Punjabi', 'Vegan', 'High Fiber'] },
  { name: 'Millet Khichdi', emoji: '🍚', description: 'Nutritious millet and moong dal cooked with turmeric, cumin, and seasonal vegetables.', price: 219, calories: 360, protein: 14, carbs: 58, fat: 6, isVegan: true, isGlutenFree: true, tags: ['Vegan', 'Gluten-Free', 'Healthy', 'Comfort Food'] },
  { name: 'Grilled Tandoori Chicken', emoji: '🍗', description: 'Tender chicken marinated in yogurt and tandoori spices, grilled to perfection with salad.', price: 349, calories: 520, protein: 48, carbs: 12, fat: 18, isVegan: false, tags: ['North Indian', 'High Protein', 'Tandoori'] },
  { name: 'Palak Corn Quinoa Bowl', emoji: '🥬', description: 'Fresh spinach puree with sweet corn, quinoa, and a squeeze of lemon. Power-packed and green.', price: 279, calories: 390, protein: 16, carbs: 52, fat: 10, isVegan: true, isGlutenFree: true, tags: ['Vegan', 'Gluten-Free', 'Healthy'] },
  { name: 'Oats Upma', emoji: '🥣', description: 'Rolled oats tempered with mustard seeds, curry leaves, and fresh vegetables. South Indian style.', price: 179, calories: 320, protein: 12, carbs: 48, fat: 8, isVegan: true, tags: ['South Indian', 'Breakfast', 'Healthy', 'Vegan'] },
  { name: 'Moong Dal Chilla', emoji: '🫓', description: 'Protein-rich green moong lentil pancakes with paneer filling and green chutney.', price: 199, calories: 340, protein: 20, carbs: 36, fat: 10, isVegan: false, tags: ['Breakfast', 'High Protein', 'Healthy'] },
  { name: 'Chickpea Salad', emoji: '🥗', description: 'Boiled chickpeas with cucumber, tomato, onion, lemon dressing, and chaat masala.', price: 229, calories: 380, protein: 16, carbs: 56, fat: 8, isVegan: true, isGlutenFree: true, tags: ['Vegan', 'Gluten-Free', 'Salad', 'High Fiber'] },
];

const CATEGORIES = [
  { name: 'Breakfast', slug: 'breakfast', icon: '🌅' },
  { name: 'Lunch', slug: 'lunch', icon: '☀️' },
  { name: 'Dinner', slug: 'dinner', icon: '🌙' },
  { name: 'Vegan', slug: 'vegan', icon: '🌱' },
  { name: 'High Protein', slug: 'high-protein', icon: '💪' },
  { name: 'Comfort Food', slug: 'comfort-food', icon: '🏠' },
];

const INDIAN_USERS = [
  { name: 'Amit Sharma', email: 'amit.sharma@gmail.com', phone: '+91 98110 11234', address: { street: '42 Aravali Nagar', city: 'Jaipur', state: 'Rajasthan', zip: '302001', country: 'India' } },
  { name: 'Sneha Gupta', email: 'sneha.gupta@gmail.com', phone: '+91 99100 22345', address: { street: '17 Vasant Kunj', city: 'Delhi', state: 'Delhi', zip: '110070', country: 'India' } },
  { name: 'Rohan Mehta', email: 'rohan.mehta@gmail.com', phone: '+91 90290 33456', address: { street: '8 Koregaon Park', city: 'Pune', state: 'Maharashtra', zip: '411001', country: 'India' } },
  { name: 'Pooja Verma', email: 'pooja.verma@gmail.com', phone: '+91 91590 44567', address: { street: '55 Indiranagar', city: 'Bengaluru', state: 'Karnataka', zip: '560038', country: 'India' } },
  { name: 'Arjun Singh', email: 'arjun.singh@gmail.com', phone: '+91 88260 55678', address: { street: '23 Sector 17', city: 'Chandigarh', state: 'Punjab', zip: '160017', country: 'India' } },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
  await Promise.all([User.deleteMany(), Category.deleteMany(), Meal.deleteMany(), Order.deleteMany(), Review.deleteMany()]);
  console.log('Cleared existing data');

  const adminPass = await bcrypt.hash('Admin@123', 12);
  await User.create({ name: 'Gaurav Saini', email: 'admin@omnifoodindia.in', password: adminPass, role: 'admin', phone: '+91 98765 43210', address: { city: 'Jaipur', state: 'Rajasthan', country: 'India' } });

  const userPass = await bcrypt.hash('User@123', 12);
  const users = await User.insertMany(INDIAN_USERS.map(u => ({ ...u, password: userPass })));

  const cats = await Category.insertMany(CATEGORIES);
  const meals = await Meal.insertMany(
    MEALS_DATA.map((m, i) => ({
      ...m,
      rating: +(4 + Math.random()).toFixed(1),
      reviewCount: Math.floor(Math.random() * 80 + 20),
      category: cats[i % cats.length]._id,
    }))
  );

  for (const user of users) {
    const randomMeals = meals.slice(0, 3);
    const subtotal = randomMeals.reduce((s, m) => s + m.price, 0);
    const tax = Math.round(subtotal * 0.05);
    const deliveryFee = 49;
    await Order.create({
      user: user._id,
      items: randomMeals.map((m) => ({ meal: m._id, name: m.name, emoji: m.emoji, quantity: 1, price: m.price })),
      subtotal, tax, deliveryFee, total: subtotal + tax + deliveryFee,
      status: 'delivered', paymentStatus: 'paid',
      deliveryAddress: user.address,
    });
  }

  console.log('✅ Seed complete — Omnifood India 🇮🇳');
  console.log('Admin → admin@omnifoodindia.in / Admin@123');
  console.log('Users → amit.sharma@gmail.com / User@123 (and others)');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
