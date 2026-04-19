import { Router } from 'express';
import { mockPayment } from './payment.controller';

export const paymentRouter = Router();

paymentRouter.post('/:id/payments/mock', mockPayment);
