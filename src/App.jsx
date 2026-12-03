import { useEffect, useMemo, useState, useCallback } from 'react';
import { fetchProducts, fetchCategories } from './api.js';
import { useDebounced, useLocalStorage } from './hooks/useLocalStorage.js';
import Header from './components/Header.jsx';
import Toolbar from './components/Toolbar.jsx';
import ProductCard, { ProductCardSkeleton } from './components/ProductCard.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';

const SORTS = {
  featured: null,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  discount: (a, b) => b.discountPercentage - a.discountPercentage,
};

function readParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get('q') || '',
    category: p.get('category') || 'all',
    sort: SORTS.hasOwnProperty(p.get('sort')) ? p.get('sort') : 'featured',
  };
}

export default function App() {
  const initial = useMemo(readParams, []);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState(initial.q);
  const [category, setCategory] = useState(initial.category);
  const [sort, setSort] = useState(initial.sort);
  const [selected, setSelected] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [theme, setTheme] = useLocalStorage(
    'shoplens:theme',
    document.documentElement.dataset.theme || 'light'
  );

  const debouncedQuery = useDebounced(query, 200);

  // Theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Data
  useEffect(() => {
    const ctrl = new AbortController();
    setStatus('loading');
    Promise.all([fetchProducts(ctrl.signal), fetchCategories(ctrl.signal)])
      .then(([p, c]) => {
        setProducts(p);
        setCategories(c);
        setStatus('ready');
      })
      .catch((e) => {
        if (e.name === 'AbortError') return;
        setError(e.message || 'Something went wrong');
        setStatus('error');
      });
    return () => ctrl.abort();
  }, [reloadKey]);

  // Keep filters in the URL so a filtered view can be shared or bookmarked.
  useEffect(() => {
    const p = new URLSearchParams();
    if (debouncedQuery.trim()) p.set('q', debouncedQuery.trim());
    if (category !== 'all') p.set('category', category);
    if (sort !== 'featured') p.set('sort', sort);
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [debouncedQuery, category, sort]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;
    return counts;
  }, [products]);

  const visible = useMemo(() => {
    const terms = debouncedQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!terms.length) return true;
      const hay = `${p.title} ${p.brand || ''} ${p.category} ${p.description}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    const cmp = SORTS[sort];
    if (cmp) list = [...list].sort(cmp);
    return list;
  }, [products, debouncedQuery, category, sort]);

  const resetFilters = useCallback(() => {
    setQuery('');
    setCategory('all');
    setSort('featured');
  }, []);

  const categoryName =
    category === 'all' ? 'All products' : categories.find((c) => c.slug === category)?.name || category;

  return (
    <>
      <Header
        query={query}
        onQuery={setQuery}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="container">
        <Toolbar
          categories={categories}
          counts={categoryCounts}
          total={products.length}
          category={category}
          onCategory={setCategory}
          sort={sort}
          onSort={setSort}
          loading={status === 'loading'}
        />

        <div className="results-head">
          <h1>{categoryName}</h1>
          {status === 'ready' && (
            <p className="muted" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'product' : 'products'}
              {debouncedQuery.trim() && <> matching “{debouncedQuery.trim()}”</>}
            </p>
          )}
        </div>

        {status === 'error' && (
          <div className="state">
            <h2>Couldn’t load products</h2>
            <p className="muted">{error}. Check your connection and try again.</p>
            <button className="btn btn-primary" onClick={() => setReloadKey((k) => k + 1)}>
              Retry
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="grid" aria-busy="true">
            {Array.from({ length: 12 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {status === 'ready' && visible.length === 0 && (
          <div className="state">
            <h2>No products found</h2>
            <p className="muted">Try a different search term or category.</p>
            <button className="btn" onClick={resetFilters}>
              Clear filters
            </button>
          </div>
        )}

        {status === 'ready' && visible.length > 0 && (
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={setSelected} />
            ))}
          </div>
        )}
      </main>

      <footer className="footer container">
        <p className="muted">
          ShopLens · demo storefront · product data from{' '}
          <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
            DummyJSON
          </a>
        </p>
      </footer>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
