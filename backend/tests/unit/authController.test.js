jest.mock(
  '../../src/services/authService',
  () => ({ registerUser: jest.fn() }),
  { virtual: true },
);

const authService = require('../../src/services/authService');
const { register } = require('../../src/controllers/authController');

describe('authController.register', () => {
  const requestBody = {
    name: 'Yash Hogade',
    email: 'yash@example.com',
    password: 'Password123',
  };

  const createResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the created user with status 201', async () => {
    const user = {
      id: 'user-1',
      name: 'Yash Hogade',
      email: 'yash@example.com',
      role: 'user',
    };
    authService.registerUser.mockResolvedValue(user);
    const req = { body: requestBody };
    const res = createResponse();
    const next = jest.fn();

    await register(req, res, next);

    expect(authService.registerUser).toHaveBeenCalledWith(requestBody);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { user },
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('forwards service errors to Express error middleware', async () => {
    const error = new Error('registration failed');
    authService.registerUser.mockRejectedValue(error);
    const req = { body: requestBody };
    const res = createResponse();
    const next = jest.fn();

    await register(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
