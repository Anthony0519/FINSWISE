import { TransactionService } from '../../../src/services/transaction.service';
import { Transaction } from '../../../src/models/transaction.model';
import mongoose from 'mongoose';

// Mock the Transaction model
jest.mock('../../../src/models/transaction.model');

describe('TransactionService', () => {
  let transactionService: TransactionService;

  beforeEach(() => {
    jest.clearAllMocks();
    transactionService = new TransactionService();
  });

  describe('createTransaction', () => {
    it('should create a new transaction', async () => {
      // Arrange
      const mockTransactionData = {
        userId: new mongoose.Types.ObjectId().toString(),
        amount: 100,
        type: 'expense',
        category: 'groceries',
        description: 'Weekly grocery shopping',
        date: new Date()
      };

      const mockSavedTransaction = {
        ...mockTransactionData,
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (Transaction.create as jest.Mock).mockResolvedValue(mockSavedTransaction);

      // Act
      const result = await transactionService.createTransaction(mockTransactionData);

      // Assert
      expect(Transaction.create).toHaveBeenCalledWith(mockTransactionData);
      expect(result).toEqual(mockSavedTransaction);
    });

    it('should throw an error if transaction creation fails', async () => {
      // Arrange
      const mockTransactionData = {
        userId: new mongoose.Types.ObjectId().toString(),
        amount: 100,
        type: 'expense',
        category: 'groceries',
        description: 'Weekly grocery shopping',
        date: new Date()
      };

      const mockError = new Error('Database error');
      (Transaction.create as jest.Mock).mockRejectedValue(mockError);

      // Act & Assert
      await expect(transactionService.createTransaction(mockTransactionData))
        .rejects.toThrow('Database error');
    });
  });

  describe('getTransactionsByUserId', () => {
    it('should return transactions for a specific user', async () => {
      // Arrange
      const userId = new mongoose.Types.ObjectId().toString();
      const mockTransactions = [
        {
          _id: new mongoose.Types.ObjectId().toString(),
          userId,
          amount: 100,
          type: 'expense',
          category: 'groceries',
          description: 'Weekly grocery shopping',
          date: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: new mongoose.Types.ObjectId().toString(),
          userId,
          amount: 2000,
          type: 'income',
          category: 'salary',
          description: 'Monthly salary',
          date: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      (Transaction.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockTransactions)
        })
      });

      // Act
      const result = await transactionService.getTransactionsByUserId(userId);

      // Assert
      expect(Transaction.find).toHaveBeenCalledWith({ userId });
      expect(result).toEqual(mockTransactions);
    });
  });
});