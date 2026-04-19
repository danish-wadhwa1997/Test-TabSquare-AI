import { Decimal } from '@prisma/client/runtime/library';
import { menuRepository } from '../menu/menu.repository';
import { ordersRepository } from './orders.repository';
import { emitOrderCreated, emitOrderStatusUpdated } from '../../realtime/socket';
import { TAX_RATE, ORDER_STATUS, ORDER_STATUS_LIST } from '../../config/constants';
import { AppError } from '../../middleware/errorHandler';
import type { CreateOrderInput, OrderResponse } from './orders.types';

function decimalToNumber(d: Decimal): number {
  return Number(d);
}

function mapOrderToResponse(order: {
  id: string;
  customerSessionId: string;
  status: string;
  subtotalAmount: Decimal;
  taxAmount: Decimal;
  totalAmount: Decimal;
  paymentStatus: string;
  receivedAt: Date | null;
  preparingAt: Date | null;
  readyAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  items: Array<{
    id: string;
    menuItemId: string;
    nameSnapshot: string;
    unitPriceSnapshot: Decimal;
    quantity: number;
    prepTimeMinutesSnapshot: number | null;
    specialInstructions: string | null;
    options: Array<{ nameSnapshot: string; priceDeltaSnapshot: Decimal }>;
  }>;
}): OrderResponse {
  return {
    id: order.id,
    customerSessionId: order.customerSessionId,
    status: order.status as OrderResponse['status'],
    subtotalAmount: decimalToNumber(order.subtotalAmount),
    taxAmount: decimalToNumber(order.taxAmount),
    totalAmount: decimalToNumber(order.totalAmount),
    paymentStatus: order.paymentStatus as OrderResponse['paymentStatus'],
    receivedAt: order.receivedAt?.toISOString() ?? null,
    preparingAt: order.preparingAt?.toISOString() ?? null,
    readyAt: order.readyAt?.toISOString() ?? null,
    completedAt: order.completedAt?.toISOString() ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      menuItemId: item.menuItemId,
      nameSnapshot: item.nameSnapshot,
      unitPriceSnapshot: decimalToNumber(item.unitPriceSnapshot),
      quantity: item.quantity,
      prepTimeMinutesSnapshot: item.prepTimeMinutesSnapshot,
      specialInstructions: item.specialInstructions,
      options: item.options.map((o) => ({
        nameSnapshot: o.nameSnapshot,
        priceDeltaSnapshot: decimalToNumber(o.priceDeltaSnapshot),
      })),
    })),
  };
}

export const ordersService = {
  async createOrder(input: CreateOrderInput): Promise<OrderResponse> {
    const itemIds = [...new Set(input.items.map((i) => i.menuItemId))];
    const menuItems = await menuRepository.findManyByIds(itemIds);
    type MenuItemRow = Awaited<ReturnType<typeof menuRepository.findManyByIds>>[number];
    const itemMap = new Map<string, MenuItemRow>(menuItems.map((m: MenuItemRow) => [m.id, m]));

    let subtotal = 0;
    const orderItemsData: Array<{
      menuItemId: string;
      nameSnapshot: string;
      unitPriceSnapshot: Decimal;
      quantity: number;
      prepTimeMinutesSnapshot: number | null;
      specialInstructions: string | null;
      options: Array<{ nameSnapshot: string; priceDeltaSnapshot: Decimal }>;
    }> = [];

    for (const line of input.items) {
      const menuItem = itemMap.get(line.menuItemId);
      if (!menuItem) {
        throw { statusCode: 400, code: 'INVALID_ITEM', message: `Menu item not found: ${line.menuItemId}` } as AppError;
      }
      if (!menuItem.isAvailable) {
        throw { statusCode: 409, code: 'ITEM_UNAVAILABLE', message: `Item unavailable: ${menuItem.name}` } as AppError;
      }
      if (menuItem.stockQuantity != null && menuItem.stockQuantity < line.quantity) {
        throw {
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: `Insufficient stock for: ${menuItem.name}`,
          details: { menuItemId: menuItem.id },
        } as AppError;
      }

      const selectedOptionIds = new Set(line.selectedOptionIds ?? []);
      const optionSnapshots: Array<{ nameSnapshot: string; priceDeltaSnapshot: Decimal }> = [];
      let unitPrice = Number(menuItem.basePrice);

      for (const group of menuItem.optionGroups) {
        for (const opt of group.options) {
          if (selectedOptionIds.has(opt.id)) {
            optionSnapshots.push({
              nameSnapshot: opt.name,
              priceDeltaSnapshot: opt.priceDelta,
            });
            unitPrice += Number(opt.priceDelta);
          }
        }
      }

      const lineTotal = unitPrice * line.quantity;
      subtotal += lineTotal;

      orderItemsData.push({
        menuItemId: menuItem.id,
        nameSnapshot: menuItem.name,
        unitPriceSnapshot: new Decimal(unitPrice),
        quantity: line.quantity,
        prepTimeMinutesSnapshot: menuItem.prepTimeMinutes,
        specialInstructions: line.specialInstructions ?? null,
        options: optionSnapshots,
      });
    }

    const taxAmount = Math.round(subtotal * TAX_RATE * 100) / 100;
    const totalAmount = subtotal + taxAmount;

    const receivedAt = new Date();
    const stockUpdates = input.items.map((line) => ({ menuItemId: line.menuItemId, quantity: line.quantity }));
    let order;
    try {
      order = await ordersRepository.create(
        {
          customerSessionId: input.customerSessionId,
          status: ORDER_STATUS.RECEIVED,
          subtotalAmount: new Decimal(subtotal),
          taxAmount: new Decimal(taxAmount),
          totalAmount: new Decimal(totalAmount),
          paymentStatus: 'PENDING',
          receivedAt,
          items: orderItemsData,
        },
        stockUpdates
      );
    } catch (e) {
      const err = e as Error;
      if (err.message?.startsWith('INSUFFICIENT_STOCK:')) {
        throw {
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: 'Insufficient stock for one or more items (concurrent order)',
          details: { menuItemId: err.message.replace('INSUFFICIENT_STOCK:', '') },
        } as AppError;
      }
      throw e;
    }

    const response = mapOrderToResponse(order);
    emitOrderCreated({ orderId: order.id, order: response });
    return response;
  },

  async getOrderById(id: string): Promise<OrderResponse | null> {
    const order = await ordersRepository.findById(id);
    return order ? mapOrderToResponse(order) : null;
  },

  async listOrders(args: { status?: string; limit?: number; offset?: number }): Promise<OrderResponse[]> {
    const orders = await ordersRepository.findMany(args);
    return orders.map(mapOrderToResponse);
  },

  async updateOrderStatus(
    id: string,
    newStatus: string
  ): Promise<OrderResponse> {
    const order = await ordersRepository.findById(id);
    if (!order) {
      throw { statusCode: 404, code: 'NOT_FOUND', message: 'Order not found' } as AppError;
    }
    const currentIndex = ORDER_STATUS_LIST.indexOf(order.status as (typeof ORDER_STATUS_LIST)[number]);
    const newIndex = ORDER_STATUS_LIST.indexOf(newStatus as (typeof ORDER_STATUS_LIST)[number]);
    if (newIndex === -1 || newIndex <= currentIndex) {
      throw {
        statusCode: 400,
        code: 'INVALID_STATUS_TRANSITION',
        message: `Invalid status transition from ${order.status} to ${newStatus}`,
      } as AppError;
    }

    const timestamps: {
      receivedAt?: Date;
      preparingAt?: Date;
      readyAt?: Date;
      completedAt?: Date;
    } = {};
    const now = new Date();
    if (newStatus === ORDER_STATUS.PREPARING) timestamps.preparingAt = now;
    if (newStatus === ORDER_STATUS.READY) timestamps.readyAt = now;
    if (newStatus === ORDER_STATUS.COMPLETED) timestamps.completedAt = now;

    const updated = await ordersRepository.updateStatus(id, newStatus, timestamps);
    const response = mapOrderToResponse(updated);
    emitOrderStatusUpdated({
      orderId: id,
      status: newStatus,
      timestamps: {
        receivedAt: updated.receivedAt?.toISOString() ?? null,
        preparingAt: updated.preparingAt?.toISOString() ?? null,
        readyAt: updated.readyAt?.toISOString() ?? null,
        completedAt: updated.completedAt?.toISOString() ?? null,
      },
    });
    return response;
  },
};
