import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { AppError } from '../../middleware/errorHandler';

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      next({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Email and password required',
      } as AppError);
      return;
    }
    const result = await authService.login(email, password);
    if (!result) {
      next({ statusCode: 401, code: 'UNAUTHORIZED', message: 'Invalid credentials' } as AppError);
      return;
    }
    res.cookie('token', result.token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });
    res.json({ user: result.user, token: result.token });
  } catch (e) {
    next(e);
  }
}

export async function logout(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.clearCookie('token');
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = (req as Request & { user?: { userId: string; email: string; role: string } }).user;
    if (!user) {
      next({ statusCode: 401, code: 'UNAUTHORIZED', message: 'Not authenticated' } as AppError);
      return;
    }
    const profile = await authService.getProfile(user.userId);
    if (!profile) {
      next({ statusCode: 404, code: 'NOT_FOUND', message: 'User not found' } as AppError);
      return;
    }
    res.json(profile);
  } catch (e) {
    next(e);
  }
}
