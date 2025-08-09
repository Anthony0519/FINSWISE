import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Create unique filename with timestamp and original extension
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

// File filter - validate file types
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Accept specific file types based on mimetype
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Only JPEG, PNG, GIF, PDF, Excel, and CSV files are allowed.'));
  }
};

// Create multer upload instance with limits
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

// Single file upload middleware
export const uploadSingleFile = (fieldName: string) => (req: Request, res: Response, next: NextFunction) => {
  const uploadMiddleware = upload.single(fieldName);

  uploadMiddleware(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Multer error (file too large, etc.)
      return next(new AppError(`Upload error: ${err.message}`, 400));
    } else if (err) {
      // Other errors
      return next(new AppError(err.message, 400));
    }
    next();
  });
};

// Multiple files upload middleware
export const uploadMultipleFiles = (fieldName: string, maxCount: number = 5) => (req: Request, res: Response, next: NextFunction) => {
  const uploadMiddleware = upload.array(fieldName, maxCount);

  uploadMiddleware(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return next(new AppError(`Upload error: ${err.message}`, 400));
    } else if (err) {
      return next(new AppError(err.message, 400));
    }
    next();
  });
};

// Fields upload middleware (different fields with different file counts)
export const uploadFields = (fields: { name: string; maxCount: number }[]) => (req: Request, res: Response, next: NextFunction) => {
  const uploadMiddleware = upload.fields(fields);

  uploadMiddleware(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return next(new AppError(`Upload error: ${err.message}`, 400));
    } else if (err) {
      return next(new AppError(err.message, 400));
    }
    next();
  });
};