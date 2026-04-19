'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCartStore, cartTax, cartTotal } from '@/store/cartStore';
import { useSessionStore } from '@/store/sessionStore';
import { ordersApi, paymentApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import styles from './CheckoutForm.module.css';

export function CheckoutForm() {
  const lines = useCartStore((s) => s.lines);
  const getSubtotal = useCartStore((s) => s.subtotal);
  const clear = useCartStore((s) => s.clear);
  const getOrCreateSessionId = useSessionStore((s) => s.getOrCreateSessionId);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<boolean | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const st = getSubtotal();
  const total = cartTotal(st);

  if (lines.length === 0 && !orderId) {
    return (
      <div className="card">
        <p>Cart is empty.</p>
        <Link href="/" className={`btn primary ${styles.emptyCta}`}>
          Browse menu
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const customerSessionId = getOrCreateSessionId();
      const body = {
        customerSessionId,
        items: lines.map((l) => ({
          menuItemId: l.menuItemId,
          quantity: l.quantity,
          selectedOptionIds: l.selectedOptions.map((o) => o.id),
          specialInstructions: l.specialInstructions,
        })),
      };
      const order = await ordersApi.create(body);
      setOrderId(order.id);
      clear();
      const payment = await paymentApi.mock(order.id, true);
      setPaymentSuccess(payment.paymentStatus === 'SUCCESS');
      if (payment.paymentStatus === 'SUCCESS') {
        router.push(`/order/${order.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (orderId && paymentSuccess) {
    return (
      <div className="card">
        <p className="badge success">Order placed successfully!</p>
        <Link href={`/order/${orderId}`} className={`btn primary ${styles.successCta}`}>
          Track order
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <p>Total: ${total.toFixed(2)}</p>
      {error && <p className={styles.error}>{error}</p>}
      <button
        type="button"
        className={`btn primary ${styles.primaryCta}`}
        onClick={handlePlaceOrder}
        disabled={loading}
      >
        {loading ? 'Placing order...' : 'Place order & pay (mock)'}
      </button>
    </div>
  );
}
