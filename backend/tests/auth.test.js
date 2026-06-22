const request = require('supertest');
const app = require('../src/server');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { MongoMemoryServer } = require('mongodb-memory-server');

describe('Auth API', () => {
  let mongoServer;
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  });

  afterAll(async () => {
    await User.deleteMany({ email: 'test@example.com' });
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  test('register -> login flow', async () => {
    const email = 'test@example.com';
    await User.deleteMany({ email });

    const registerRes = await request(app).post('/api/auth/register').send({ name: 'Test', email, password: 'password123' });
    expect(registerRes.status).toBe(200);
    expect(registerRes.body.token).toBeDefined();

    const loginRes = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();
  });
});
