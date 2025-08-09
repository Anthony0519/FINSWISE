import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';
import swaggerUi from "swagger-ui-express";
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';
import logger from './config/logger';
import swaggerSpec from './utils/docs.setup';

// Create Express application
const app: Application = express();

// Implement security HTTP headers
app.use(helmet());

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parser
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// CORS
app.use(cors({origin: "*"}));

// Compression
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  max: 100, // 100 requests per windowMs
  windowMs: 60 * 60 * 1000, // 1 hour
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Routes
app.use('/api/v1', routes);

// Health check endpoint
app.get('/finwise', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'API is running'
  });
});

// Handle undefined routes
app.all('*', (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

// Global error handler
app.use(errorHandler);

export default app;