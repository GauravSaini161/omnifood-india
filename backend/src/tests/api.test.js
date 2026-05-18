const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const { User, Meal, Category, Cart } = require('../models');
const bcrypt = require('bcryptjs');

let userToken, adminToken, mealId, userId;

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/omnifood_test';
  await mongoose.connect(uri);
  await User.deleteMany({});
  await Meal.deleteMany({});
  await Category.deleteMany({});
  await Cart.deleteMany({});

  const pass = await bcrypt.hash('Test@123', 12);
  const adminPass = await bcrypt.hash('Admin@123', 12);

  const user = await User.create({ name: 'Test User', email: 'test@test.com', password: pass });
  const admin = await User.create({ name: 'Admin', email: 'admin@test.com', password: adminPass, role: 'admin' });
  userId = user._id;

  const cat = await Category.create({ name: 'TestCat', slug: 'testcat' });
  const meal = await Meal.create({
    name: 'Test Meal', description: 'A test meal desc', price: 299, emoji: '🥗',
    category: cat._id, calories: 400, isAvailable: true, rating: 4.5, reviewCount: 10,
  });
  mealId = meal._id;

  // Login both
  const uRes = await request(app).post('/api/auth/login').send({ email: 'test@test.com', password: 'Test@123' });
  userToken = uRes.body.data?.token;

  const aRes = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin@123' });
  adminToken = aRes.body.data?.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// ── AUTH ──────────────────────────────────────────────────
describe('Auth API', () => {
  it('POST /register — creates user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'New User', email: 'new@test.com', password: 'Test@123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.token).toBeDefined();
  });

  it('POST /register — rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup', email: 'test@test.com', password: 'Test@123',
    });
    expect(res.statusCode).toBe(400);
  });

  it('POST /login — returns token', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@test.com', password: 'Test@123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('POST /login — rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@test.com', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });

  it('GET /me — returns current user', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('test@test.com');
  });

  it('GET /me — rejects without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('POST /forgot-password — responds 200 for any email', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'anyone@test.com' });
    expect(res.statusCode).toBe(200);
  });
});

// ── MEALS ──────────────────────────────────────────────────
describe('Meals API', () => {
  it('GET /meals — returns meals list', async () => {
    const res = await request(app).get('/api/meals');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.meals)).toBe(true);
    expect(res.body.data.meals.length).toBeGreaterThan(0);
  });

  it('GET /meals — supports pagination', async () => {
    const res = await request(app).get('/api/meals?page=1&limit=5');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.page).toBe(1);
  });

  it('GET /meals/:id — returns single meal', async () => {
    const res = await request(app).get(`/api/meals/${mealId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.meal.name).toBe('Test Meal');
  });

  it('GET /meals/:id — 404 for invalid id', async () => {
    const res = await request(app).get('/api/meals/000000000000000000000000');
    expect(res.statusCode).toBe(404);
  });

  it('POST /meals — admin can create meal', async () => {
    const res = await request(app).post('/api/meals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Admin Meal', description: 'Created by admin', price: 15.99, emoji: '🍕', isAvailable: true });
    expect(res.statusCode).toBe(201);
  });

  it('POST /meals — user cannot create meal', async () => {
    const res = await request(app).post('/api/meals')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'User Meal', description: 'Should fail', price: 9.99, emoji: '🥗' });
    expect(res.statusCode).toBe(403);
  });

  it('GET /meals/categories — returns categories', async () => {
    const res = await request(app).get('/api/meals/categories');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.categories)).toBe(true);
  });
});

// ── CART ──────────────────────────────────────────────────
describe('Cart API', () => {
  it('GET /cart — requires auth', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.statusCode).toBe(401);
  });

  it('GET /cart — returns empty cart for new user', async () => {
    const res = await request(app).get('/api/cart').set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
  });

  it('POST /cart/add — adds item', async () => {
    const res = await request(app).post('/api/cart/add')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ mealId: mealId.toString(), quantity: 2 });
    expect(res.statusCode).toBe(200);
  });

  it('PUT /cart/update — updates quantity', async () => {
    const res = await request(app).put('/api/cart/update')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ mealId: mealId.toString(), quantity: 3 });
    expect(res.statusCode).toBe(200);
  });

  it('DELETE /cart/remove/:id — removes item', async () => {
    const res = await request(app).delete(`/api/cart/remove/${mealId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
  });
});

// ── ORDERS ──────────────────────────────────────────────────
describe('Orders API', () => {
  let orderId;

  it('POST /orders — creates order', async () => {
    const res = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        items: [{ meal: mealId, name: 'Test Meal', emoji: '🥗', quantity: 2, price: 299 }],
        subtotal: 25.98, tax: 2.08, deliveryFee: 49, total: 33.05,
        deliveryAddress: { street: '123 Main St', city: 'NYC', state: 'NY', zip: '10001', country: 'US' },
      });
    expect(res.statusCode).toBe(201);
    orderId = res.body.data.order._id;
  });

  it('GET /orders — returns user orders', async () => {
    const res = await request(app).get('/api/orders').set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.orders)).toBe(true);
  });

  it('GET /orders/:id — returns single order', async () => {
    const res = await request(app).get(`/api/orders/${orderId}`).set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.order._id).toBe(orderId);
  });

  it('PUT /orders/:id/status — admin updates status', async () => {
    const res = await request(app).put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'delivering' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.order.status).toBe('delivering');
  });
});

// ── CONTACT ──────────────────────────────────────────────────
describe('Contact API', () => {
  it('POST /contact — submits message', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Test', email: 'test@test.com', message: 'Hello, this is a test message.',
    });
    expect(res.statusCode).toBe(201);
  });
});

// ── ADMIN ──────────────────────────────────────────────────
describe('Admin API', () => {
  it('GET /admin/dashboard — admin gets stats', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.stats).toBeDefined();
  });

  it('GET /admin/dashboard — user is forbidden', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('GET /admin/users — returns users list', async () => {
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.users)).toBe(true);
  });
});
