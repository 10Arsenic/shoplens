import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../api.js';
import { StarIcon } from './Icons.jsx';

export function originalPrice(p) {
  return p.discountPercentage > 0 ? p.price / (1 - p.discountPercentage / 100) : p.price;
}

export default function ProductCard({ product: p, onOpen }) {
  const { items, add } = useCart();
  const inCart = items.find((i) => i.id === p.id)?.qty || 0;
  const soldOut = p.stock <= 0;

  return (
    <article className="card">
      <button className="card-media" onClick={() => onOpen(p)} aria-label={`View details for ${p.title}`}>
        <img src={p.thumbnail} alt="" loading="lazy" width="300" height="300" />
        {p.discountPercentage >= 10 && <span className="tag">−{Math.round(p.discountPercentage)}%</span>}
      </button>
      <div className="card-body">
        <p className="card-brand muted">{p.brand || p.category.replace(/-/g, ' ')}</p>
        <h3 className="card-title">
          <button className="link-btn" onClick={() => onOpen(p)}>
            {p.title}
          </button>
        </h3>
        <div className="rating" aria-label={`Rated ${p.rating.toFixed(1)} out of 5`}>
          <StarIcon /> {p.rating.toFixed(1)}
        </div>
        <div className="card-foot">
          <div className="price">
            <strong>{formatPrice(p.price)}</strong>
            {p.discountPercentage >= 1 && <s className="muted">{formatPrice(originalPrice(p))}</s>}
          </div>
          <button className="btn btn-primary btn-sm" disabled={soldOut} onClick={() => add(p)}>
            {soldOut ? 'Sold out' : inCart ? `Add (${inCart})` : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <div className="card-media skeleton" />
      <div className="card-body">
        <div className="skeleton line" style={{ width: '40%' }} />
        <div className="skeleton line" style={{ width: '85%' }} />
        <div className="skeleton line" style={{ width: '30%' }} />
        <div className="skeleton line" style={{ width: '55%', height: 28 }} />
      </div>
    </div>
  );
}
