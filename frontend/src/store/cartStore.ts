import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MenuItemDto, MenuItemOptionDto } from '@/types/api';

export interface CartLine {
  menuItemId: string;
  name: string;
  basePrice: number;
  selectedOptions: { id: string; name: string; priceDelta: number }[];
  quantity: number;
  specialInstructions?: string;
}

function getLineTotal(line: CartLine): number {
  const unitPrice = line.basePrice + line.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
  return unitPrice * line.quantity;
}

export const useCartStore = create<{
  lines: CartLine[];
  add: (item: MenuItemDto, quantity: number, selectedOptions: MenuItemOptionDto[], specialInstructions?: string) => void;
  updateQuantity: (menuItemId: string, optionKey: string, quantity: number) => void;
  remove: (menuItemId: string, optionKey: string) => void;
  clear: () => void;
  subtotal: () => number;
  sessionId: string | null;
  setSessionId: (id: string) => void;
}>()(
  persist(
    (set, get) => ({
      lines: [],
      sessionId: null,
      setSessionId: (id) => set({ sessionId: id }),

      add: (item, quantity, selectedOptions, specialInstructions) => {
        const optionKey = selectedOptions.map((o) => o.id).sort().join(',');
        set((state) => {
          const existing = state.lines.find(
            (l) => l.menuItemId === item.id && l.selectedOptions.map((o) => o.id).sort().join(',') === optionKey
          );
          const newLine: CartLine = {
            menuItemId: item.id,
            name: item.name,
            basePrice: item.basePrice,
            selectedOptions: selectedOptions.map((o) => ({ id: o.id, name: o.name, priceDelta: o.priceDelta })),
            quantity: existing ? existing.quantity + quantity : quantity,
            specialInstructions,
          };
          const others = state.lines.filter(
            (l) => !(l.menuItemId === item.id && l.selectedOptions.map((o) => o.id).sort().join(',') === optionKey)
          );
          return { lines: [...others, newLine] };
        });
      },

      updateQuantity: (menuItemId, optionKey, quantity) => {
        set((state) => ({
          lines: state.lines
            .map((l) => {
              const key = l.selectedOptions.map((o) => o.id).sort().join(',');
              if (l.menuItemId === menuItemId && key === optionKey) {
                return quantity <= 0 ? null : { ...l, quantity };
              }
              return l;
            })
            .filter((l): l is CartLine => l !== null),
        }));
      },

      remove: (menuItemId, optionKey) => {
        set((state) => ({
          lines: state.lines.filter((l) => {
            const key = l.selectedOptions.map((o) => o.id).sort().join(',');
            return !(l.menuItemId === menuItemId && key === optionKey);
          }),
        }));
      },

      clear: () => set({ lines: [] }),

      subtotal: () => get().lines.reduce((s, l) => s + getLineTotal(l), 0),
    }),
    { name: 'cart', partialize: (s) => ({ lines: s.lines, sessionId: s.sessionId }) }
  )
);

export const TAX_RATE = 0.1;
export function cartTax(subtotal: number): number {
  return Math.round(subtotal * TAX_RATE * 100) / 100;
}
export function cartTotal(subtotal: number): number {
  return subtotal + cartTax(subtotal);
}
