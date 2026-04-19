'use client';

import Link from 'next/link';
import { useCartStore, cartTax, cartTotal } from '@/store/cartStore';
import styles from './CartView.module.css';

function lineKey(line: { menuItemId: string; selectedOptions: { id: string }[] }) {
  return line.menuItemId + '_' + line.selectedOptions.map((o) => o.id).sort().join(',');
}

export function CartView() {
  const lines = useCartStore((s) => s.lines);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const remove = useCartStore((s) => s.remove);
  const getSubtotal = useCartStore((s) => s.subtotal);

  const st = getSubtotal();
  const tax = cartTax(st);
  const total = cartTotal(st);

  if (lines.length === 0) {
    return (
      <div className="card">
        <p>Your cart is empty.</p>
        <Link href="/" className={`btn primary ${styles.emptyCta}`}>
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <ul className={styles.linesList}>
        {lines.map((line) => {
          const unitPrice =
            line.basePrice + line.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
          const key = lineKey(line);
          return (
            <li key={key} className={styles.lineRow}>
              <div>
                <strong>{line.name}</strong>
                {line.selectedOptions.length > 0 && (
                  <span className={styles.lineMeta}>
                    {' '}
                    ({line.selectedOptions.map((o) => o.name).join(', ')})
                  </span>
                )}
                {line.specialInstructions && (
                  <div className={styles.note}>Note: {line.specialInstructions}</div>
                )}
                <div className={styles.lineTotal}>
                  ${unitPrice.toFixed(2)} × {line.quantity} = ${(unitPrice * line.quantity).toFixed(2)}
                </div>
              </div>
              <div className={styles.qtyControls}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => updateQuantity(line.menuItemId, line.selectedOptions.map((o) => o.id).sort().join(','), line.quantity - 1)}
                >
                  −
                </button>
                <span>{line.quantity}</span>
                <button
                  type="button"
                  className="btn"
                  onClick={() => updateQuantity(line.menuItemId, line.selectedOptions.map((o) => o.id).sort().join(','), line.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => remove(line.menuItemId, line.selectedOptions.map((o) => o.id).sort().join(','))}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className={styles.summary}>
        <div>Subtotal: ${st.toFixed(2)}</div>
        <div>Tax (10%): ${tax.toFixed(2)}</div>
        <div className={styles.summaryTotal}>Total: ${total.toFixed(2)}</div>
      </div>
      <Link href="/checkout" className={`btn primary ${styles.checkoutCta}`}>
        Proceed to checkout
      </Link>
    </div>
  );
}
