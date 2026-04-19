export interface MenuItemOptionDto {
  id: string;
  name: string;
  priceDelta: number;
  isDefault: boolean;
}

export interface MenuItemOptionGroupDto {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: MenuItemOptionDto[];
}

export interface MenuItemDto {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  prepTimeMinutes: number;
  isAvailable: boolean;
  tags: string[];
  optionGroups: MenuItemOptionGroupDto[];
}

export interface MenuCategoryDto {
  id: string;
  name: string;
  sortOrder: number;
  items: MenuItemDto[];
}

export type OrderStatus = 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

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
