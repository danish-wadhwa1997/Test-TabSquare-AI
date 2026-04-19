import { Router } from 'express';
import * as ordersController from './orders.controller';
import { authMiddleware } from '../../middleware/auth';

export const ordersRouter = Router();

ordersRouter.post('/', ordersController.createOrder);
ordersRouter.get('/', authMiddleware, ordersController.listOrders);
ordersRouter.get('/:id', ordersController.getOrder);
ordersRouter.patch('/:id/status', authMiddleware, ordersController.updateOrderStatus);
