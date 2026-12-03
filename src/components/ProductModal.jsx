import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../api.js';
import { CloseIcon, StarIcon } from './Icons.jsx';
import { originalPrice } from './ProductCard.jsx';
import { useDialog } from './useDialog.js';

export default function ProductModal({ product: p, onClose }) {
  const ref = useDialog(true, onClose);
  const { add } = useCart();
  const images = p.images?.length ? p.images : [p.thumbnail];
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = p.stock <= 0;

  const handleAdd = () => {
    add(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} ref={ref}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>

        <div className="modal-gallery">
          <div className="modal-image">
            <img src={images[active]} alt={p.title} />
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button
                  key={src}
                  className={`thumb${i === active ? ' active' : ''}`}
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1}`}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-info">
          <p className="muted card-brand">{p.brand || p.category.replace(/-/g, ' ')}</p>
          <h2 id="modal-title">{p.title}</h2>
          <div className="rating">
            <StarIcon /> {p.rating.toFixed(1)} <span className="muted">· {p.availabilityStatus || `${p.stock} in stock`}</span>
          </div>

          <div className="price price-lg">
            <strong>{formatPrice(p.price)}</strong>
            {p.discountPercentage >= 1 && (
              <>
                <s className="muted">{formatPrice(originalPrice(p))}</s>
                <span className="tag tag-inline">−{Math.round(p.discountPercentage)}%</span>
              </>
            )}
          </div>

          <p className="description">{p.description}</p>

          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}>−</button>
              <span aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} aria-label="Increase quantity" disabled={qty >= p.stock}>+</button>
            </div>
            <button className="btn btn-primary btn-grow" onClick={handleAdd} disabled={soldOut}>
              {soldOut ? 'Sold out' : added ? 'Added ✓' : `Add to cart · ${formatPrice(p.price * qty)}`}
            </button>
          </div>
          <p className="muted small">{p.stock} in stock</p>
        </div>
      </div>
    </div>
  );
}
