import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config({
  path: path.resolve(process.cwd(), '.env')
});

// Environment variables schema validation
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  MONGO_URI: z.string().min(1, { message: 'MONGO_URI is required' }),
  JWT_SECRET: z.string().min(1, { message: 'JWT_SECRET is required' }),
  JWT_EXPIRES_IN: z.string().default('7d'),
  JWT_COOKIE_EXPIRES_IN: z.string().default('7'),
  EMAIL_USERNAME: z.string().optional(),
  EMAIL_PASSWORD: z.string().optional(),
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.string().optional(),
  EMAIL_USER: z.string().optional(),
  PAYSTACK_SECRET_KEY: z.string().min(1, { message: 'PAYSTACK_SECRET_KEY is required' }),
  PAYSTACK_BASE_URL: z.string().min(1, { message: 'PAYSTACK_BASE_URL is required' }),
});

// Parse and validate environment variables
const envParse = () => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map((err) => {
        return `${err.path.join('.')}: ${err.message}`;
      });

      console.error('❌ Invalid environment variables:', errorMessages);
    } else {
      console.error('❌ Error parsing environment variables:', error);
    }

    process.exit(1);
  }
};

export const env = envParse();