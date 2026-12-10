jest.mock('../../src/models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}));

const User = require('../../src/models/User');
const bcrypt = require('bcryptjs');
const { registerUser } = require('../../src/services/authService');

describe('authService.registerUser', () => {
  const validInput = {
    name: '  Yash Hogade  ',
    email: ' YASH@example.com ',
    password: 'Password123',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed-password');
  });

  it('rejects missing fields with a 400 error', async () => {
    await expect(registerUser({ name: 'Yash' })).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('rejects invalid email addresses', async () => {
    await expect(registerUser({ ...validInput, email: 'not-an-email' }))
      .rejects.toMatchObject({ statusCode: 400 });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('rejects passwords shorter than eight characters', async () => {
    await expect(registerUser({ ...validInput, password: 'short' }))
      .rejects.toMatchObject({ statusCode: 400 });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('rejects an already registered email', async () => {
    User.findOne.mockResolvedValue({ id: 'existing-user' });

    await expect(registerUser(validInput)).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('normalizes fields, hashes the password, and creates a user', async () => {
    const safeUser = {
      id: 'user-1',
      name: 'Yash Hogade',
      email: 'yash@example.com',
      role: 'user',
    };
    const createdUser = {
      _id: { toString: () => 'user-1' },
      name: 'Yash Hogade',
      email: 'yash@example.com',
      role: 'user',
    };
    User.create.mockResolvedValue(createdUser);

    await expect(registerUser(validInput)).resolves.toEqual(safeUser);

    expect(User.findOne).toHaveBeenCalledWith({ email: 'yash@example.com' });
    expect(bcrypt.hash).toHaveBeenCalledWith('Password123', 10);
    expect(User.create).toHaveBeenCalledWith({
      name: 'Yash Hogade',
      email: 'yash@example.com',
      passwordHash: 'hashed-password',
      role: 'user',
    });
  });

  it('maps a concurrent duplicate-key error to 409', async () => {
    User.create.mockRejectedValue({ code: 11000 });

    await expect(registerUser(validInput)).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});
