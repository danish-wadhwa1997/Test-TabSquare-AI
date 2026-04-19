import Link from 'next/link';
import { CartView } from '@/components/cart/CartView';
import layout from '@/styles/layout.module.css';
import styles from './CartPage.module.css';

export default function CartPage() {
  return (
    <div className="container">
      <header className={layout.pageHeader}>
        <Link href="/" className={styles.headerLink}>
          Menu
        </Link>
        <h1>Your Cart</h1>
      </header>
      <CartView />
    </div>
  );
}
