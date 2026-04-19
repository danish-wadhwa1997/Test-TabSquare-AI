import Link from 'next/link';
import { AdminOrdersList } from '@/components/admin/AdminOrdersList';
import layout from '@/styles/layout.module.css';
import styles from '../AdminPages.module.css';

export default function AdminOrdersPage() {
  return (
    <div className="container">
      <header className={layout.pageHeader}>
        <h1>Kitchen — Orders</h1>
        <div className={layout.headerActions}>
          <Link href="/admin/login" className={styles.headerLink}>
            Login
          </Link>
          <Link href="/" className={styles.headerLink}>
            Customer view
          </Link>
        </div>
      </header>
      <AdminOrdersList />
    </div>
  );
}
