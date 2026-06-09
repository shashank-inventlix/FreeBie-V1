import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import config from '../config/app';
import { MESSAGES } from '../constants/messages';

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  // 1. If it's not an instance of ApiError, normalize it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || (error.name === 'ValidationError' ? 400 : 500);
    const message = error.message || MESSAGES.SYSTEM.INTERNAL_SERVER_ERROR;
    error = new ApiError(statusCode, message, err.errors || [], err.stack);
  }

  // 2. Handle specific Mongo & Mongoose errors
  // Duplicate key (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = `Account with this ${field} already exists.`;
    error = new ApiError(400, message);
  }

  // Mongoose Cast Error (e.g. invalid ObjectId format)
  if (err.name === 'CastError') {
    const message = `Invalid format for resource ${err.path}: ${err.value}`;
    error = new ApiError(400, message);
  }

  // 3. Handle JsonWebToken Errors
  if (err.name === 'TokenExpiredError' || err.message === 'TokenExpired') {
    error = new ApiError(401, MESSAGES.AUTH.SESSION_EXPIRED);
  }
  if (err.name === 'JsonWebTokenError' || err.message === 'TokenInvalid') {
    error = new ApiError(401, MESSAGES.AUTH.UNAUTHORIZED);
  }

  // 4. Formulate standardized response payload
  const response = {
    success: false,
    message: error.message,
    errors: error.errors,
    ...(config.isDevelopment && { stack: error.stack }), // Only show stack trace in development
  };

  res.status(error.statusCode).json(response);
};

export default errorHandler;
