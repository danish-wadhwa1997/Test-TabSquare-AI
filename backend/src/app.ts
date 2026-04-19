import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { menuRouter } from './modules/menu/menu.router';
import { ordersRouter } from './modules/orders/orders.router';
import { authRouter } from './modules/auth/auth.router';
import { paymentRouter } from './modules/payment/payment.router';

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/menu', menuRouter);
app.use('/api/v1/orders', ordersRouter);
app.use('/api/v1/orders', paymentRouter); // POST /api/v1/orders/:id/payments/mock

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
