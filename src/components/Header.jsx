import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { SearchIcon, CartIcon, SunIcon, MoonIcon, CloseIcon } from './Icons.jsx';

export default function Header({ query, onQuery, theme, onToggleTheme, onOpenCart }) {
  const { count } = useCart();
  const inputRef = useRef(null);

  // "/" focuses search, like many catalogue sites.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="header">
      <div className="container header-inner">
        <a className="logo" href="/" aria-label="ShopLens home">
          <span className="logo-mark" aria-hidden="true">
            <SearchIcon width={18} height={18} />
          </span>
          <span>ShopLens</span>
        </a>

        <label className="search">
          <SearchIcon className="search-icon" />
          <span className="sr-only">Search products</span>
          <input
            ref={inputRef}
            type="search"
            placeholder="Search products, brands…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && onQuery('')}
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => onQuery('')} aria-label="Clear search">
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </label>

        <div className="header-actions">
          <button
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button className="icon-btn cart-btn" onClick={onOpenCart} aria-label={`Open cart, ${count} items`}>
            <CartIcon />
            {count > 0 && <span className="badge">{count > 99 ? '99+' : count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
