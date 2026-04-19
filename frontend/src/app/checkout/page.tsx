import Link from 'next/link';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import layout from '@/styles/layout.module.css';
import styles from './CheckoutPage.module.css';

export default function CheckoutPage() {
  return (
    <div className="container">
      <header className={layout.stackHeader}>
        <Link href="/cart" className={styles.headerLink}>
          ← Cart
        </Link>
        <h1 className={layout.stackHeaderTitle}>Checkout</h1>
      </header>
      <CheckoutForm />
    </div>
  );
}
