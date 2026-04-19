import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from './errorHandler';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body) as T;
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        next({
          statusCode: 400,
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: e.flatten(),
        } as AppError);
      } else {
        next(e);
      }
    }
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req.query) as T;
      Object.assign(req.query, parsed);
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        next({
          statusCode: 400,
          code: 'VALIDATION_ERROR',
          message: 'Invalid query parameters',
          details: e.flatten(),
        } as AppError);
      } else {
        next(e);
      }
    }
  };
}
