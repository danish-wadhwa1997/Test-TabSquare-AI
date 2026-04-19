import { prisma } from '../../db/client';
import { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const orderInclude = {
  items: { include: { options: true } },
};

type CreateOrderData = {
  customerSessionId: string;
  userId?: string;
  status: string;
  subtotalAmount: Decimal;
  taxAmount: Decimal;
  totalAmount: Decimal;
  paymentStatus: string;
  receivedAt: Date;
  items: Array<{
    menuItemId: string;
    nameSnapshot: string;
    unitPriceSnapshot: Decimal;
    quantity: number;
    prepTimeMinutesSnapshot: number | null;
    specialInstructions: string | null;
    options: Array<{ nameSnapshot: string; priceDeltaSnapshot: Decimal }>;
  }>;
};

export const ordersRepository = {
  async create(data: CreateOrderData, stockUpdates: Array<{ menuItemId: string; quantity: number }>) {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const order = await tx.order.create({
        data: {
          customerSessionId: data.customerSessionId,
          userId: data.userId,
          status: data.status,
          subtotalAmount: data.subtotalAmount,
          taxAmount: data.taxAmount,
          totalAmount: data.totalAmount,
          paymentStatus: data.paymentStatus,
          receivedAt: data.receivedAt,
          items: {
            create: data.items.map((item) => ({
              menuItemId: item.menuItemId,
              nameSnapshot: item.nameSnapshot,
              unitPriceSnapshot: item.unitPriceSnapshot,
              quantity: item.quantity,
              prepTimeMinutesSnapshot: item.prepTimeMinutesSnapshot,
              specialInstructions: item.specialInstructions,
              options: {
                create: item.options.map((o) => ({
                  nameSnapshot: o.nameSnapshot,
                  priceDeltaSnapshot: o.priceDeltaSnapshot,
                })),
              },
            })),
          },
        },
        include: orderInclude,
      });
      for (const { menuItemId, quantity } of stockUpdates) {
        const item = await tx.menuItem.findUnique({ where: { id: menuItemId } });
        if (item?.stockQuantity != null) {
          if (item.stockQuantity < quantity) {
            throw new Error(`INSUFFICIENT_STOCK:${menuItemId}`);
          }
          await tx.menuItem.update({
            where: { id: menuItemId },
            data: { stockQuantity: { decrement: quantity } },
          });
        }
      }
      return order;
    });
  },

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
  },

  async findMany(args: { status?: string; limit?: number; offset?: number }) {
    const where = args.status ? { status: args.status } : {};
    return prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
      take: args.limit ?? 50,
      skip: args.offset ?? 0,
    });
  },

  async updateStatus(
    id: string,
    status: string,
    timestamps: {
      receivedAt?: Date;
      preparingAt?: Date;
      readyAt?: Date;
      completedAt?: Date;
    }
  ) {
    return prisma.order.update({
      where: { id },
      data: { status, ...timestamps },
      include: orderInclude,
    });
  },

  async decrementStock(menuItemId: string, quantity: number): Promise<boolean> {
    const item = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
    if (!item || item.stockQuantity == null) return true; // unlimited
    const updated = await prisma.menuItem.updateMany({
      where: { id: menuItemId, stockQuantity: { gte: quantity } },
      data: { stockQuantity: { decrement: quantity } },
    });
    return updated.count > 0;
  },
};
