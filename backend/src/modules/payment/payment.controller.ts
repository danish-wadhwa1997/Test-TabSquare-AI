import { Request, Response, NextFunction } from 'express';
import { paymentService } from './payment.service';
import { AppError } from '../../middleware/errorHandler';

export async function mockPayment(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { success } = (req.body as { success?: boolean }) ?? {};
    const result = await paymentService.processMockPayment(req.params.id, success !== false);
    if (!result) {
      next({ statusCode: 404, code: 'NOT_FOUND', message: 'Order not found' } as AppError);
      return;
    }
    res.json(result);
  } catch (e) {
    next(e);
  }
}
