import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

const ORDER_NAMESPACE = '/orders';

let io: Server | null = null;

export function initSocketServer(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()) ?? ['http://localhost:3000'],
      methods: ['GET', 'POST'],
    },
    path: '/ws',
  });

  io.of(ORDER_NAMESPACE).on('connection', (socket: Socket) => {
    socket.on('join_order', (orderId: string) => {
      socket.join(roomForOrder(orderId));
    });
    socket.on('join_kitchen', () => {
      socket.join(KITCHEN_ROOM);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initSocketServer first.');
  }
  return io;
}

const KITCHEN_ROOM = 'kitchen:orders';

export function roomForOrder(orderId: string): string {
  return `order:${orderId}`;
}

export interface OrderCreatedPayload {
  orderId: string;
  order: unknown;
}

export function emitOrderCreated(payload: OrderCreatedPayload): void {
  const server = getIO();
  server.of(ORDER_NAMESPACE).to(KITCHEN_ROOM).emit('order_created', payload);
}

export interface OrderStatusUpdatedPayload {
  orderId: string;
  status: string;
  timestamps: {
    receivedAt?: string | null;
    preparingAt?: string | null;
    readyAt?: string | null;
    completedAt?: string | null;
  };
}

export function emitOrderStatusUpdated(payload: OrderStatusUpdatedPayload): void {
  const server = getIO();
  const ns = server.of(ORDER_NAMESPACE);
  ns.to(roomForOrder(payload.orderId)).emit('order_status_updated', payload);
  ns.to(KITCHEN_ROOM).emit('order_status_updated', payload);
}
