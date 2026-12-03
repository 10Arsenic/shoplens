import { createContext, useContext, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const CartContext = createContext(null);

/**
 * Cart items are stored as a small snapshot of the product (id, title, price,
 * thumbnail, stock) plus qty, so the cart renders instantly on reload
 * without waiting for the API.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('shoplens:cart', []);

  const add = useCallback(
    (product, qty = 1) =>
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        const max = product.stock || 99;
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, max) } : i
          );
        }
        const { id, title, price, thumbnail, stock, brand } = product;
        return [...prev, { id, title, price, thumbnail, stock, brand, qty: Math.min(qty, max) }];
      }),
    [setItems]
  );

  const setQty = useCallback(
    (id, qty) =>
      setItems((prev) =>
        qty <= 0
          ? prev.filter((i) => i.id !== id)
          : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, i.stock || 99) } : i))
      ),
    [setItems]
  );

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), [setItems]);
  const clear = useCallback(() => setItems([]), [setItems]);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
    return { items, count, subtotal, add, setQty, remove, clear };
  }, [items, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
