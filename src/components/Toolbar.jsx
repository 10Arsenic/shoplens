export default function Toolbar({ categories, counts, total, category, onCategory, sort, onSort, loading }) {
  return (
    <div className="toolbar">
      <div className="chips" role="radiogroup" aria-label="Filter by category">
        <Chip active={category === 'all'} onClick={() => onCategory('all')} label="All" count={total} />
        {loading
          ? Array.from({ length: 8 }, (_, i) => <span key={i} className="chip skeleton" style={{ width: 90 }} />)
          : categories.map((c) => (
              <Chip
                key={c.slug}
                active={category === c.slug}
                onClick={() => onCategory(c.slug)}
                label={c.name}
                count={counts[c.slug] || 0}
              />
            ))}
      </div>

      <label className="sort">
        <span className="muted">Sort</span>
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
          <option value="discount">Biggest discount</option>
        </select>
      </label>
    </div>
  );
}

function Chip({ active, onClick, label, count }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      className={`chip${active ? ' active' : ''}`}
      onClick={onClick}
    >
      {label}
      <span className="chip-count">{count}</span>
    </button>
  );
}
