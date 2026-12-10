jest.mock('../../src/controllers/authController', () => ({
  register: jest.fn((request, response) =>
    response.status(201).json({ success: true }),
  ),
  login: jest.fn((request, response) =>
    response.status(200).json({ success: true }),
  ),
}));

const express = require('express');
const request = require('supertest');
const authController = require('../../src/controllers/authController');
const authRoutes = require('../../src/routes/authRoutes');

const app = express();
app.use('/api/auth', authRoutes);

describe('authRoutes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('routes POST /register to the registration controller', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Yash', email: 'yash@example.com', password: 'Password123' });

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({ success: true });
    expect(authController.register).toHaveBeenCalledTimes(1);
  });
});
