import { UserModel } from '../../../src/models/user.model';
import { hashPassword } from '../../../src/utils/passwordHash.util';

describe('User Model', () => {
  const userData = {
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
    role: 'user' as const,
  };

  it('should create a new user successfully', async () => {
    const user = await UserModel.create(userData);
    expect(user).toHaveProperty('_id');
    expect(user.email).toBe(userData.email);
    expect(user.firstName).toBe(userData.firstName);
    expect(user.lastName).toBe(userData.lastName);
    expect(user.role).toBe(userData.role);
    expect(user.isEmailVerified).toBe(false);
    expect(user.isActive).toBe(true);
  });

  it('should hash the password before saving', async () => {
    const user = await UserModel.create(userData);
    expect(user.password).not.toBe(userData.password);

    // Verify the password was hashed correctly
    const validPassword = await user.matchPassword(userData.password);
    expect(validPassword).toBe(true);
  });

  it('should not save a user with duplicate email', async () => {
    await UserModel.create(userData);

    // Try creating another user with the same email
    await expect(UserModel.create(userData)).rejects.toThrow();
  });

  it('should generate tokens correctly', async () => {
    const user = await UserModel.create(userData);

    const token = user.getSignedToken();
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);

    const refreshToken = user.getRefreshToken();
    expect(typeof refreshToken).toBe('string');
    expect(refreshToken.length).toBeGreaterThan(0);

    const resetToken = user.getResetPasswordToken();
    expect(typeof resetToken).toBe('string');
    expect(resetToken.length).toBeGreaterThan(0);
    expect(user.resetPasswordToken).toBeDefined();
    expect(user.resetPasswordExpire).toBeDefined();

    const verificationToken = user.getEmailVerificationToken();
    expect(typeof verificationToken).toBe('string');
    expect(verificationToken.length).toBeGreaterThan(0);
    expect(user.emailVerificationToken).toBeDefined();
    expect(user.emailVerificationExpire).toBeDefined();
  });

  it('should compare passwords correctly', async () => {
    const hashedPassword = await hashPassword(userData.password);
    const user = await UserModel.create({
      ...userData,
      password: hashedPassword,
    });

    const isMatch = await user.matchPassword(userData.password);
    expect(isMatch).toBe(true);

    const isNotMatch = await user.matchPassword('wrongpassword');
    expect(isNotMatch).toBe(false);
  });
});