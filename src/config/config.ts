import dotenv from 'dotenv';
import Joi from 'joi';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Define validation schema for environment variables
const envSchema = Joi.object()
  .keys({
    // Server Configuration
    NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
    PORT: Joi.number().default(3000),
    API_VERSION: Joi.string().default('v1'),
    API_PREFIX: Joi.string().default('/api'),

    // MongoDB Connection
    MONGO_URI: Joi.string().required().description('MongoDB connection string'),
    MONGODB_URI_TEST: Joi.string().description('MongoDB test connection string'),

    // JWT Authentication
    JWT_SECRET: Joi.string().required().min(16).description('JWT secret key'),
    JWT_EXPIRES_IN: Joi.string().default('1d').description('JWT access token expiration'),
    JWT_COOKIE_EXPIRES_IN: Joi.string().default('30d').description('JWT refresh token expiration'),
    JWT_RESET_PASSWORD_EXPIRATION: Joi.string().default('10m').description('JWT reset password token expiration'),

    // Email Configuration
    EMAIL_USER: Joi.string().email().description('Email from address'),
    EMAIL_HOST: Joi.string().description('EMAIL host'),
    EMAIL_PORT: Joi.number().description('EMAIL port'),
    EMAIL_USERNAME: Joi.string().description('EMAIL username'),
    EMAIL_PASSWORD: Joi.string().description('EMAIL password'),

    // File Upload Limits
    MAX_FILE_SIZE: Joi.number().default(5242880).description('Maximum file size in bytes'),
    ALLOWED_FILE_TYPES: Joi.string().description('Comma-separated list of allowed file types'),

    // Security
    CORS_ORIGIN: Joi.string().default('*').description('CORS origin'),
    RATE_LIMIT_WINDOW_MS: Joi.number().default(900000).description('Rate limit window in milliseconds'),
    RATE_LIMIT_MAX: Joi.number().default(100).description('Maximum number of requests per window'),

    // Logging
    LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'http', 'debug').default('info'),
    LOG_OUTPUT: Joi.string().valid('console', 'file', 'both').default('console'),

    // payments
    PAYSTACK_SECRET_KEY: Joi.string().required().description('Paystack API key'),
    PAYSTACK_BASE_URL: Joi.string().required().description('Paystack API URL'),
  })
  .unknown();

// Validate environment variables
const { value: envVars, error } = envSchema.prefs({ errors: { label: 'key' } }).validate(process.env);

if (error) {
  throw new Error(`Environment validation error: ${error.message}`);
}

// Export validated environment variables
export default {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  api: {
    version: envVars.API_VERSION,
    prefix: envVars.API_PREFIX,
  },
  mongoose: {
    url: envVars.NODE_ENV === 'test' ? envVars.MONGODB_URI_TEST : envVars.MONGODB_URI,
    options: {
      autoIndex: envVars.NODE_ENV !== 'production',
    },
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    accessExpirationInterval: envVars.JWT_EXPIRES_IN,
    refreshExpirationInterval: envVars.JWT_COOKIE_EXPIRES_IN,
    resetPasswordExpirationInterval: envVars.JWT_RESET_PASSWORD_EXPIRATION,
  },
  email: {
    from: envVars.EMAIL_USERNAME,
    smtp: {
      host: envVars.EMAIL_HOST,
      port: envVars.EMAIL_PORT,
      auth: {
        user: envVars.EMAIL_USER,
        pass: envVars.EMAIL_PASSWORD,
      },
    },
  },
  upload: {
    maxSize: parseInt(envVars.MAX_FILE_SIZE, 10),
    allowedTypes: envVars.ALLOWED_FILE_TYPES ? envVars.ALLOWED_FILE_TYPES.split(',') : [],
  },
  security: {
    cors: {
      origin: envVars.CORS_ORIGIN,
    },
    rateLimit: {
      windowMs: parseInt(envVars.RATE_LIMIT_WINDOW_MS, 10),
      max: parseInt(envVars.RATE_LIMIT_MAX, 10),
    },
  },
  logging: {
    level: envVars.LOG_LEVEL,
    output: envVars.LOG_OUTPUT,
  },
  payments: {
    paystack: {
      secretKey: envVars.PAYSTACK_SECRET_KEY,
      baseUrl: envVars.PAYSTACK_BASE_URL,
    },
  },
};