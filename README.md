# ShopLens

A responsive product catalogue built with React and Vite. Product data comes from the free [DummyJSON](https://dummyjson.com) API.

**Live demo:** https://shoplens-dusky.vercel.app

## Features

- **Catalogue:** about 194 products in 24 categories, with loading skeletons and an error state that has a retry button
- **Search:** debounced, multi-word search across title, brand, category and description. Press `/` to jump to the search box and `Esc` to clear it
- **Category filters:** filter chips that show a product count for each category
- **Sorting:** by price (low to high or high to low), rating, or biggest discount
- **Shareable views:** the search, category and sort are kept in the URL (`?q=phone&category=smartphones`)
- **Product details:** a modal with an image gallery, quantity picker and stock limits. On phones it becomes a bottom sheet
- **Cart:** a slide-out drawer where you can change quantities, remove items, see a free-shipping progress bar and check out (demo only). The cart is saved in `localStorage`, so it is still there after a reload
- **Dark mode:** follows the system setting the first time, then remembers your choice. The theme is set before the first paint, so the page does not flash
- **Accessibility:** semantic markup, labelled controls, keyboard support (Esc closes dialogs, focus is kept inside open dialogs and returned on close), and support for reduced motion

## Tech

React 18, Vite 5, and plain CSS with custom properties. There is no UI library and no backend.

```
src/
  api.js                 DummyJSON fetchers + price formatter
  App.jsx                data loading, filter/sort state, URL sync
  context/CartContext.jsx  cart state persisted to localStorage
  hooks/useLocalStorage.js useLocalStorage + useDebounced
  components/            Header, Toolbar, ProductCard, ProductModal, CartDrawer, Icons, useDialog
  styles.css             design tokens (light/dark) + layout
```

The app loads the whole catalogue in one request and does the filtering in the browser. With about 200 items, search and filter results show up instantly and need no extra network calls.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

```bash
npx vercel --prod
```

Vercel detects Vite on its own. The build command is `vite build` and the output folder is `dist`.
