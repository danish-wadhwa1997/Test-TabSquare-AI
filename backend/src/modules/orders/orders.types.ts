import { ORDER_STATUS, PAYMENT_STATUS } from '../../config/constants';

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export interface CreateOrderItemInput {
  menuItemId: string;
  quantity: number;
  selectedOptionIds?: string[];
  specialInstructions?: string;
}

export interface CreateOrderInput {
  customerSessionId: string;
  items: CreateOrderItemInput[];
}

export interface OrderItemOptionSnapshot {
  nameSnapshot: string;
  priceDeltaSnapshot: number;
}

export interface OrderItemResponse {
  id: string;
  menuItemId: string;
  nameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  prepTimeMinutesSnapshot: number | null;
  specialInstructions: string | null;
  options: OrderItemOptionSnapshot[];
}

export interface OrderResponse {
  id: string;
  customerSessionId: string;
  status: OrderStatus;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  receivedAt: string | null;
  preparingAt: string | null;
  readyAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemResponse[];
}
