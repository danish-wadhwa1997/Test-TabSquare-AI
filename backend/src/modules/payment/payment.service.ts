import { prisma } from '../../db/client';
import { PAYMENT_STATUS } from '../../config/constants';

export const paymentService = {
  async processMockPayment(orderId: string, success: boolean): Promise<{ orderId: string; paymentStatus: string } | null> {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return null;
    const paymentStatus = success ? PAYMENT_STATUS.SUCCESS : PAYMENT_STATUS.FAILED;
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });
    return { orderId, paymentStatus };
  },
};
