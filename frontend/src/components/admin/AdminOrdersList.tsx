'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { useKitchenOrders } from '@/hooks/useKitchenOrders';
import type { OrderResponse } from '@/types/api';
import styles from './AdminOrdersList.module.css';

const STATUS_ORDER: OrderResponse['status'][] = ['RECEIVED', 'PREPARING', 'READY', 'COMPLETED'];

export function AdminOrdersList() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const queryClient = useQueryClient();

  const onOrderCreated = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
  }, [queryClient]);

  const onStatusUpdated = useCallback(
    (orderId: string) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
    },
    [queryClient]
  );

  useKitchenOrders(onOrderCreated, onStatusUpdated);

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['admin', 'orders', statusFilter],
    queryFn: () => ordersApi.list({ status: statusFilter || undefined }),
    retry: (_, err) => !String((err as Error).message).includes('401'),
  });

  if (isLoading) return <p>Loading orders...</p>;
  if (error) {
    const msg = (error as Error).message;
    return (
      <div className="card">
        <p>Unable to load orders: {msg}</p>
        <p className={styles.errorHint}>
          Kitchen list requires login. <Link href="/admin/login">Log in</Link> (e.g. admin@restaurant.local / admin123 after seed).
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className={`formGroup ${styles.filterGroup}`}>
        <label>Filter by status</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={styles.filterSelect}
        >
          <option value="">All</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {!orders?.length ? (
        <p>No orders.</p>
      ) : (
        <ul className={styles.ordersList}>
          {orders.map((order) => (
            <li key={order.id} className="card">
              <OrderRow order={order} onStatusUpdated={() => onStatusUpdated(order.id)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderRow({
  order,
  onStatusUpdated,
}: {
  order: OrderResponse;
  onStatusUpdated: () => void;
}) {
  const queryClient = useQueryClient();
  const currentIndex = STATUS_ORDER.indexOf(order.status);
  const nextStatus = STATUS_ORDER[currentIndex + 1];

  const handleUpdateStatus = async () => {
    if (!nextStatus) return;
    try {
      await ordersApi.updateStatus(order.id, nextStatus);
      onStatusUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <div className={styles.orderHeaderRow}>
        <div>
          <strong>Order #{order.id.slice(0, 8)}</strong>
          <span className={`badge ${styles.statusBadge}`}>
            {order.status}
          </span>
          <div className={styles.orderMeta}>
            {new Date(order.createdAt).toLocaleString()} · Session: {order.customerSessionId.slice(0, 12)}…
          </div>
        </div>
        {nextStatus && (
          <button type="button" className="btn primary" onClick={handleUpdateStatus}>
            Mark as {nextStatus}
          </button>
        )}
      </div>
      <ul className={styles.itemsList}>
        {order.items.map((item) => (
          <li key={item.id}>
            {item.nameSnapshot} × {item.quantity}
            {item.specialInstructions && ` — "${item.specialInstructions}"`}
          </li>
        ))}
      </ul>
    </div>
  );
}
