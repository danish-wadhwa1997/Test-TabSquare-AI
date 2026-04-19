'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { OrderStatus } from '@/types/api';

const WS_PATH = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000';
const ORDERS_NS = '/orders';

export function useOrderTracking(orderId: string | null) {
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const s = io(WS_PATH + ORDERS_NS, { path: '/ws', transports: ['websocket'] });
    s.on('connect', () => {
      s.emit('join_order', orderId);
    });
    s.on('order_status_updated', (payload: { orderId: string; status: string }) => {
      if (payload.orderId === orderId) setStatus(payload.status as OrderStatus);
    });
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [orderId]);

  return { status, connected: socket?.connected ?? false };
}
