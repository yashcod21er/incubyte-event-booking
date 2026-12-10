const User = require('../../src/models/User');

describe('User model', () => {
  it('requires a name, email, and password hash', async () => {
    const user = new User();
    const validationError = await user.validate().catch((error) => error);

    expect(validationError.errors.name).toBeDefined();
    expect(validationError.errors.email).toBeDefined();
    expect(validationError.errors.passwordHash).toBeDefined();
  });

  it('normalizes the name and email', () => {
    const user = new User({
      name: '  Yash Hogade  ',
      email: ' YASH@EXAMPLE.COM ',
      passwordHash: 'hashed-password',
    });

    expect(user.name).toBe('Yash Hogade');
    expect(user.email).toBe('yash@example.com');
  });

  it('defaults the role to user', () => {
    const user = new User({
      name: 'Yash Hogade',
      email: 'yash@example.com',
      passwordHash: 'hashed-password',
    });

    expect(user.role).toBe('user');
  });

  it('does not select the password by default', () => {
    expect(User.schema.path('passwordHash').options.select).toBe(false);
  });

  it('creates a unique index for email', () => {
    const emailIndex = User.schema.indexes().find(([fields]) => fields.email === 1);

    expect(emailIndex).toBeDefined();
    expect(emailIndex[1].unique).toBe(true);
  });

  it('removes the password hash when converted to JSON', () => {
    const user = new User({
      name: 'Yash Hogade',
      email: 'yash@example.com',
      passwordHash: 'hashed-password',
    });

    expect(user.toJSON()).not.toHaveProperty('passwordHash');
  });
});
