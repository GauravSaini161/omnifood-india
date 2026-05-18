const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const { User } = require('../models');
const bcrypt = require('bcryptjs');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/omnifood_test');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Auth API', () => {
  it('POST /api/auth/register — creates user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User', email: 'test@test.com', password: 'Test@123',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.token).toBeDefined();
  });

  it('POST /api/auth/login — returns token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@test.com', password: 'Test@123',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('POST /api/auth/login — rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@test.com', password: 'wrong',
    });
    expect(res.statusCode).toBe(401);
  });
});

describe('Meals API', () => {
  it('GET /api/meals — returns meals list', async () => {
    const res = await request(app).get('/api/meals');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.meals)).toBe(true);
  });
});
