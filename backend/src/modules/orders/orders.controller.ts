import { Request, Response, NextFunction } from 'express';
import { ordersService } from './orders.service';
import { AppError } from '../../middleware/errorHandler';
import { z } from 'zod';

const createOrderSchema = z.object({
  customerSessionId: z.string().min(1),
  items: z.array(
    z.object({
      menuItemId: z.string().uuid(),
      quantity: z.number().int().min(1),
      selectedOptionIds: z.array(z.string().uuid()).optional(),
      specialInstructions: z.string().optional(),
    })
  ).min(1),
});

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      next({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Invalid request body',
        details: parsed.error.flatten(),
      } as AppError);
      return;
    }
    const order = await ordersService.createOrder(parsed.data);
    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
}

export async function getOrder(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await ordersService.getOrderById(req.params.id);
    if (!order) {
      next({ statusCode: 404, code: 'NOT_FOUND', message: 'Order not found' } as AppError);
      return;
    }
    res.json(order);
  } catch (e) {
    next(e);
  }
}

export async function listOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = req.query.status as string | undefined;
    const limit = req.query.limit != null ? parseInt(String(req.query.limit), 10) : undefined;
    const offset = req.query.offset != null ? parseInt(String(req.query.offset), 10) : undefined;
    const orders = await ordersService.listOrders({ status, limit, offset });
    res.json(orders);
  } catch (e) {
    next(e);
  }
}

export async function updateOrderStatus(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status } = req.body as { status?: string };
    if (!status || typeof status !== 'string') {
      next({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Missing or invalid status',
      } as AppError);
      return;
    }
    const order = await ordersService.updateOrderStatus(req.params.id, status);
    res.json(order);
  } catch (e) {
    next(e);
  }
}
