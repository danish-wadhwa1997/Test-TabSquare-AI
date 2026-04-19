import Link from 'next/link';
import { MenuList } from '@/components/menu/MenuList';
import styles from '@/styles/layout.module.css';

export default function HomePage() {
  return (
    <div className="container">
      <header className={styles.pageHeader}>
        <h1>Restaurant Menu</h1>
        <div className={styles.headerActions}>
          <Link href="/cart" className="btn primary">
            Cart
          </Link>
          <Link href="/admin/orders" className="btn">
            Kitchen
          </Link>
        </div>
      </header>
      <MenuList />
    </div>
  );
}
