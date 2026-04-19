'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { OrderResponse } from '@/types/api';

const WS_PATH = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000';
const ORDERS_NS = '/orders';

export function useKitchenOrders(
  onOrderCreated?: (order: OrderResponse) => void,
  onStatusUpdated?: (orderId: string, status: string) => void
) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const s = io(WS_PATH + ORDERS_NS, { path: '/ws', transports: ['websocket'] });
    s.on('connect', () => {
      s.emit('join_kitchen');
    });
    s.on('order_created', (payload: { order: OrderResponse }) => {
      onOrderCreated?.(payload.order);
    });
    s.on('order_status_updated', (payload: { orderId: string; status: string }) => {
      onStatusUpdated?.(payload.orderId, payload.status);
    });
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [onOrderCreated, onStatusUpdated]);

  return { connected: socket?.connected ?? false };
}
