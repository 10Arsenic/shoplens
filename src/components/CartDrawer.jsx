import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../api.js';
import { CloseIcon, TrashIcon, CartIcon } from './Icons.jsx';
import { useDialog } from './useDialog.js';

const FREE_SHIPPING = 100;

export default function CartDrawer({ open, onClose }) {
  const ref = useDialog(open, onClose);
  const { items, count, subtotal, setQty, remove, clear } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : 9.99;
  const toFree = Math.max(0, FREE_SHIPPING - subtotal);

  const checkout = () => {
    clear();
    setCheckedOut(true);
  };
  const close = () => {
    setCheckedOut(false);
    onClose();
  };

  return (
    <>
      <div className={`backdrop${open ? ' show' : ''}`} onClick={close} aria-hidden="true" />
      <aside
        className={`drawer${open ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        aria-hidden={!open}
        inert={open ? undefined : ''}
        tabIndex={-1}
        ref={ref}
      >
        <div className="drawer-head">
          <h2 id="cart-title">
            Your cart {count > 0 && <span className="muted">({count})</span>}
          </h2>
          <button className="icon-btn" onClick={close} aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        {checkedOut ? (
          <div className="drawer-empty">
            <div className="empty-icon">✓</div>
            <h3>Order placed</h3>
            <p className="muted">This is a demo store, so nothing was charged.</p>
            <button className="btn btn-primary" onClick={close}>Keep browsing</button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-empty">
            <div className="empty-icon"><CartIcon width={28} height={28} /></div>
            <h3>Your cart is empty</h3>
            <p className="muted">Items you add will be saved in this browser.</p>
            <button className="btn" onClick={close}>Start shopping</button>
          </div>
        ) : (
          <>
            {toFree > 0 ? (
              <div className="ship-note">
                Add <strong>{formatPrice(toFree)}</strong> more for free shipping
                <div className="progress"><span style={{ width: `${(subtotal / FREE_SHIPPING) * 100}%` }} /></div>
              </div>
            ) : (
              <div className="ship-note">You’ve unlocked <strong>free shipping</strong></div>
            )}

            <ul className="cart-list">
              {items.map((i) => (
                <li key={i.id} className="cart-item">
                  <img src={i.thumbnail} alt="" width="64" height="64" />
                  <div className="cart-item-info">
                    <p className="cart-item-title">{i.title}</p>
                    <p className="muted small">{formatPrice(i.price)} each</p>
                    <div className="qty qty-sm">
                      <button onClick={() => setQty(i.id, i.qty - 1)} aria-label={`Decrease ${i.title}`}>−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.id, i.qty + 1)} aria-label={`Increase ${i.title}`} disabled={i.qty >= (i.stock || 99)}>+</button>
                    </div>
                  </div>
                  <div className="cart-item-end">
                    <strong>{formatPrice(i.price * i.qty)}</strong>
                    <button className="icon-btn icon-btn-sm" onClick={() => remove(i.id)} aria-label={`Remove ${i.title}`}>
                      <TrashIcon />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="drawer-foot">
              <div className="sum-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="sum-row"><span>Shipping</span><span>{shipping ? formatPrice(shipping) : 'Free'}</span></div>
              <div className="sum-row total"><span>Total</span><span>{formatPrice(subtotal + shipping)}</span></div>
              <button className="btn btn-primary btn-block" onClick={checkout}>Checkout</button>
              <button className="btn btn-ghost btn-block" onClick={clear}>Clear cart</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
