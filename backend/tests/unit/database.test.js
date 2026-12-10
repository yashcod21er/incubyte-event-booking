jest.mock('mongoose', () => ({
  connect: jest.fn(),
}));

const mongoose = require('mongoose');
const connectDatabase = require('../../src/config/database');

const originalMongoUri = process.env.MONGODB_URI;

describe('connectDatabase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.MONGODB_URI;
  });

  afterAll(() => {
    if (originalMongoUri === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = originalMongoUri;
    }
  });

  it('connects using MONGODB_URI', async () => {
    const connection = { readyState: 1 };
    process.env.MONGODB_URI = 'mongodb://localhost:27017/events-test';
    mongoose.connect.mockResolvedValue(connection);

    await expect(connectDatabase()).resolves.toBe(connection);
    expect(mongoose.connect).toHaveBeenCalledWith(process.env.MONGODB_URI);
  });

  it('throws a clear error when MONGODB_URI is missing', async () => {
    await expect(connectDatabase()).rejects.toThrow('MONGODB_URI is required');
    expect(mongoose.connect).not.toHaveBeenCalled();
  });

  it('propagates connection errors', async () => {
    const connectionError = new Error('connection failed');
    process.env.MONGODB_URI = 'mongodb://localhost:27017/events-test';
    mongoose.connect.mockRejectedValue(connectionError);

    await expect(connectDatabase()).rejects.toBe(connectionError);
  });
});
