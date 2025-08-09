import { JwtPayload } from 'jsonwebtoken';
import { UserDocument } from '../../models/User';
import 'express';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument | JwtPayload;
      file?: Express.Multer.File;
    }
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    rawBody?: string;
  }
}