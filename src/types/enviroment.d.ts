declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // Server Configuration
      NODE_ENV: 'development' | 'production' | 'test';
      PORT: string;
      API_VERSION: string;
      API_PREFIX: string;

      // MongoDB Connection
      MONGODB_URI: string;
      MONGODB_URI_TEST: string;

      // JWT Authentication
      JWT_SECRET: string;
      JWT_ACCESS_EXPIRATION: string;
      JWT_REFRESH_EXPIRATION: string;
      JWT_RESET_PASSWORD_EXPIRATION: string;

      // Email Configuration
      EMAIL_FROM: string;
      SMTP_HOST: string;
      SMTP_PORT: string;
      SMTP_USER: string;
      SMTP_PASS: string;

      // File Upload Limits
      MAX_FILE_SIZE: string;
      ALLOWED_FILE_TYPES: string;

      // Security
      CORS_ORIGIN: string;
      RATE_LIMIT_WINDOW_MS: string;
      RATE_LIMIT_MAX: string;

      // Logging
      LOG_LEVEL: 'error' | 'warn' | 'info' | 'http' | 'debug';
      LOG_OUTPUT: 'console' | 'file' | 'both';
    }
  }
}

// Make this a module by adding an empty export
export {};