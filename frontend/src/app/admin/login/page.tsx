'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import layout from '@/styles/layout.module.css';
import styles from '../AdminPages.module.css';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authApi.login(email, password);
      router.push('/admin/orders');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container ${layout.narrowContainer}`}>
      <h1>Kitchen login</h1>
      <form onSubmit={handleSubmit} className={`card ${styles.loginCard}`}>
        <div className="formGroup">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="formGroup">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className={styles.loginError}>{error}</p>}
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className={styles.loginHint}>
        Demo: admin@restaurant.local / admin123 (after running backend seed)
      </p>
      <Link href="/admin/orders" className={styles.backLink}>
        ← Back to orders
      </Link>
    </div>
  );
}
