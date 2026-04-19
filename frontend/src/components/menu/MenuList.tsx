'use client';

import { useQuery } from '@tanstack/react-query';
import { menuApi } from '@/lib/api';
import { MenuItemCard } from './MenuItemCard';
import styles from './MenuList.module.css';

export function MenuList() {
  const { data: categories, isLoading, error } = useQuery({
    queryKey: ['menu', 'categories'],
    queryFn: menuApi.getCategories,
  });

  if (isLoading) return <p>Loading menu...</p>;
  if (error) return <p>Failed to load menu: {(error as Error).message}</p>;
  if (!categories?.length) return <p>No menu items.</p>;

  return (
    <div>
      {categories.map((cat) => (
        <section key={cat.id} className={`card ${styles.categorySection}`}>
          <h2 className={styles.categoryTitle}>{cat.name}</h2>
          <div className={styles.grid}>
            {cat.items.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
