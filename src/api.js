const BASE = 'https://dummyjson.com';

const FIELDS = [
  'id', 'title', 'description', 'category', 'price', 'discountPercentage',
  'rating', 'stock', 'brand', 'thumbnail', 'images', 'availabilityStatus',
].join(',');

async function getJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

/** The whole catalogue is ~200 items, so we fetch it once and filter on the client. */
export async function fetchProducts(signal) {
  const data = await getJson(`${BASE}/products?limit=0&select=${FIELDS}`, signal);
  return data.products;
}

/** Returns [{ slug, name }]. */
export async function fetchCategories(signal) {
  const data = await getJson(`${BASE}/products/categories`, signal);
  return data.map((c) =>
    typeof c === 'string' ? { slug: c, name: prettify(c) } : { slug: c.slug, name: c.name }
  );
}

function prettify(slug) {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

export const formatPrice = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
