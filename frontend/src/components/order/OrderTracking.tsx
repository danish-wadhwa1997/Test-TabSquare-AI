'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { useOrderTracking } from '@/hooks/useOrderTracking';
import type { OrderStatus } from '@/types/api';
import styles from './OrderTracking.module.css';

const STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: 'Order received',
  PREPARING: 'Preparing',
  READY: 'Ready for pickup',
  COMPLETED: 'Completed',
};

export function OrderTracking({ orderId }: { orderId: string }) {
  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.get(orderId),
    enabled: !!orderId,
  });
  const { status: liveStatus, connected } = useOrderTracking(orderId);
  const status = (liveStatus ?? order?.status) ?? null;

  if (isLoading) return <p>Loading order...</p>;
  if (error) return <p>Failed to load order: {(error as Error).message}</p>;
  if (!order) return <p>Order not found.</p>;

  const statusList: OrderStatus[] = ['RECEIVED', 'PREPARING', 'READY', 'COMPLETED'];
  const currentIndex = statusList.indexOf(status ?? order.status);

  return (
    <div className="card">
      <div className={styles.headerRow}>
        <h1>Order #{order.id.slice(0, 8)}</h1>
        {connected && <span className="badge info">Live</span>}
      </div>
      <div className={styles.statusList}>
        {statusList.map((s, i) => (
          <div
            key={s}
            className={[
              styles.statusRow,
              i <= currentIndex ? '' : styles.statusInactive,
              i === currentIndex ? styles.statusActive : '',
            ].join(' ')}
          >
            {i < currentIndex ? '✓' : '○'} {STATUS_LABELS[s]}
          </div>
        ))}
      </div>
      <div className={styles.itemsSection}>
        <h3>Items</h3>
        <ul className={styles.itemsList}>
          {order.items.map((item) => (
            <li key={item.id} className={styles.itemRow}>
              {item.nameSnapshot} × {item.quantity} — ${(item.unitPriceSnapshot * item.quantity).toFixed(2)}
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.summary}>
        Total: ${order.totalAmount.toFixed(2)} · Payment: {order.paymentStatus}
      </p>
      <Link href="/" className={`btn primary ${styles.backCta}`}>
        Back to menu
      </Link>
    </div>
  );
}
