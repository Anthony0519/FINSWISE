import { UserModel } from '../../../src/models/user.model';
import * as authService from '../../../src/services/auth.service';
import { ApiError } from '../../../src/utils/error.util';

// Mock UserModel
jest.mock('../../../src/models/user.model', () => ({
  UserModel: {
    create: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
  },
}));

describe('Auth Service', () => {
  const userData = {
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
  };

  const mockUser = {
    _id: 'mockUserId',
    ...userData,
    matchPassword: jest.fn(),
    getSignedToken: jest.fn(() => 'mockAccessToken'),
    getRefreshToken: jest.fn(() => 'mockRefreshToken'),
    getResetPasswordToken: jest.fn(() => 'mockResetToken'),
    save: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue(null);
      (UserModel.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.registerUser(userData);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(UserModel.create).toHaveBeenCalledWith(userData);
      expect(result.user).toEqual(expect.objectContaining({
        id: mockUser._id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
      }));
      expect(result.tokens).toEqual({
        accessToken: 'mockAccessToken',
        refreshToken: 'mockRefreshToken',
      });
    });

    it('should throw an error if email is already in use', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue({ email: userData.email });

      await expect(authService.registerUser(userData)).rejects.toThrow(
        new ApiError(400, 'Email is already in use')
      );
      expect(UserModel.create).not.toHaveBeenCalled();
    });
  });

  describe('loginUser', () => {
    it('should login a user successfully with valid credentials', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue({
        ...mockUser,
        matchPassword: jest.fn().mockResolvedValue(true),
      });

      const result = await authService.loginUser(userData.email, userData.password);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(result.tokens).toEqual({
        accessToken: 'mockAccessToken',
        refreshToken: 'mockRefreshToken',
      });
    });

    it('should throw an error if user is not found', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(authService.loginUser(userData.email, userData.password)).rejects.toThrow(
        new ApiError(401, 'Invalid credentials')
      );
    });

    it('should throw an error if password is incorrect', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue({
        ...mockUser,
        matchPassword: jest.fn().mockResolvedValue(false),
      });

      await expect(authService.loginUser(userData.email, userData.password)).rejects.toThrow(
        new ApiError(401, 'Invalid credentials')
      );
    });
  });

  describe('forgotPassword', () => {
    it('should generate reset token and send email', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue({
        ...mockUser,
        getResetPasswordToken: jest.fn(() => 'token'),
        save: jest.fn(),
      });

      await authService.forgotPassword(userData.email);

      expect(UserModel.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(mockUser.getResetPasswordToken).toHaveBeenCalled();
      expect(mockUser.save).toHaveBeenCalled();
    });

    it('should throw an error if user is not found', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue(null);

      await expect(authService.forgotPassword(userData.email)).rejects.toThrow(
        new ApiError(404, 'No user found with that email')
      );
    });
  });
});