import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../../src/app';
import { createToken } from '../../../src/utils/passwordHash.util';
import { Transaction } from '../../../src/models/transaction.model';
import { User } from '../../../src/models/user.model';

describe('Transaction API Endpoints', () => {
  let authToken: string;
  let testUserId: string;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/finance-test');

    // Create a test user
    const testUser = await User.create({
      email: 'test@example.com',
      password: 'hashedPassword123',
      firstName: 'Test',
      lastName: 'User'
    });

    testUserId = testUser._id.toString();

    // Generate auth token for test user
    authToken = createToken({
      id: testUserId,
      email: 'test@example.com'
    });
  });

  afterAll(async () => {
    // Clean up test database
    await User.deleteMany({});
    await Transaction.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear transactions before each test
    await Transaction.deleteMany({});
  });

  describe('POST /api/transactions', () => {
    it('should create a new transaction when authenticated', async () => {
      const transactionData = {
        amount: 100,
        type: 'expense',
        category: 'groceries',
        description: 'Weekly grocery shopping',
        date: new Date().toISOString()
      };

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(transactionData)
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.amount).toBe(100);
      expect(response.body.type).toBe('expense');
      expect(response.body.userId).toBe(testUserId);
    });

    it('should return 401 when not authenticated', async () => {
      const transactionData = {
        amount: 100,
        type: 'expense',
        category: 'groceries',
        description: 'Weekly grocery shopping',
        date: new Date().toISOString()
      };

      await request(app)
        .post('/api/transactions')
        .send(transactionData)
        .expect(401);
    });

    it('should return 400 when validation fails', async () => {
      const invalidData = {
        // Missing required fields
        type: 'expense',
        description: 'Weekly grocery shopping'
      };

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('errors');
    });
  });

  describe('GET /api/transactions', () => {
    beforeEach(async () => {
      // Create some test transactions
      await Transaction.create([
        {
          userId: testUserId,
          amount: 100,
          type: 'expense',
          category: 'groceries',
          description: 'Weekly grocery shopping',
          date: new Date()
        },
        {
          userId: testUserId,
          amount: 2000,
          type: 'income',
          category: 'salary',
          description: 'Monthly salary',
          date: new Date()
        }
      ]);
    });

    it('should return all transactions for the authenticated user', async () => {
      const response = await request(app)
        .get('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(2);
      expect(response.body[0].userId).toBe(testUserId);
    });

    it('should filter transactions by type', async () => {
      const response = await request(app)
        .get('/api/transactions?type=income')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(1);
      expect(response.body[0].type).toBe('income');
      expect(response.body[0].amount).toBe(2000);
    });
  });
});