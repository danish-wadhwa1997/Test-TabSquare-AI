'use client';

import { useState } from 'react';
import type { MenuItemDto } from '@/types/api';
import { useCartStore } from '@/store/cartStore';
import styles from './MenuItemCard.module.css';

interface MenuItemCardProps {
  item: MenuItemDto;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const [qty, setQty] = useState(1);
  const [selectedOpts, setSelectedOpts] = useState<Record<string, string>>({});
  const [instructions, setInstructions] = useState('');
  const add = useCartStore((s) => s.add);

  const handleAdd = () => {
    const selected = item.optionGroups.flatMap((g) => {
      const optId = selectedOpts[g.id] ?? g.options.find((o) => o.isDefault)?.id ?? g.options[0]?.id;
      return optId ? [g.options.find((o) => o.id === optId)!] : [];
    });
    add(item, qty, selected, instructions || undefined);
  };

  const g = item.optionGroups[0];
  const hasOptions = item.optionGroups.length > 0;

  return (
    <div className={`card ${styles.card}`}>
      <h3>{item.name}</h3>
      {item.description && <p className={styles.description}>{item.description}</p>}
      <p className={styles.meta}>
        ${item.basePrice.toFixed(2)} · {item.prepTimeMinutes} min
      </p>
      {item.tags?.length > 0 && (
        <div className={styles.tagsRow}>
          {item.tags.map((t) => (
            <span key={t} className={`badge ${styles.tag}`}>
              {t}
            </span>
          ))}
        </div>
      )}
      {hasOptions && g && (
        <div className={`formGroup ${styles.optionGroup}`}>
          <label>{g.name}</label>
          <select
            value={selectedOpts[g.id] ?? g.options.find((o) => o.isDefault)?.id ?? ''}
            onChange={(e) => setSelectedOpts((s) => ({ ...s, [g.id]: e.target.value }))}
            className={styles.select}
          >
            {g.options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} {o.priceDelta > 0 ? `+$${o.priceDelta.toFixed(2)}` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className={`formGroup ${styles.instructions}`}>
        <label>Special instructions</label>
        <input
          type="text"
          placeholder="Optional"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </div>
      <div className={styles.actionsRow}>
        <input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
          className={styles.qtyInput}
        />
        <button type="button" className="btn primary" onClick={handleAdd} disabled={!item.isAvailable}>
          Add to cart
        </button>
      </div>
      {!item.isAvailable && <p className={styles.unavailable}>Unavailable</p>}
    </div>
  );
}
