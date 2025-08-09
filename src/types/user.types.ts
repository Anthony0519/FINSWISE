import { Document } from 'mongoose';

/**
 * Interface for user data transfer object
 */
export interface UserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'user' | 'admin';
  avatar?: string;
  settings?: UserSettings;
  isEmailVerified?: boolean;
  isActive?: boolean;
}

/**
 * Interface for user settings
 */
export interface UserSettings {
  currency: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  notification: {
    email: boolean;
    push: boolean;
    budgetAlerts: boolean;
    goalReminders: boolean;
    weeklyReports: boolean;
  };
  defaultView: 'dashboard' | 'transactions' | 'budgets' | 'goals';
  displayFormat: {
    dateFormat: string;
    timeFormat: '12h' | '24h';
    numberFormat: {
      decimalSeparator: '.' | ',';
      thousandsSeparator: ',' | '.' | ' ' | '';
      decimalPlaces: number;
    };
  };
}

/**
 * Interface for user document extending Mongoose Document
 */
export interface UserDocument extends UserDTO, Document {
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  emailVerificationToken?: string;
  emailVerificationExpire?: Date;
  refreshToken?: string;

  // Methods
  matchPassword(enteredPassword: string): Promise<boolean>;
  getSignedToken(): string;
  getRefreshToken(): string;
  getResetPasswordToken(): string;
  getEmailVerificationToken(): string;
}

/**
 * Interface for auth response
 */
export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    avatar?: string;
    settings?: UserSettings;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}