# Tune the mini-shop's cache

**Class session:** Week 9 – Day 5: Caching, Refetching & Stale Data

**Author:** Teta Aline

## What it does

The React Query mini-shop (DummyJSON products), with its cache tuned on purpose:

- **Query key factories + `queryOptions`** in `src/api/queries.js`: every query has its own `staleTime` and `gcTime`, with the reason written in [CACHE.md](CACHE.md).
- **Order status widget:** a pretend order is polled every 5 seconds with `refetchInterval` (placed → packed → shipped → delivered) and polling stops at "delivered".
- **♥ favourite button** on the cards and in the product details: an optimistic update of the list **and** detail caches, rollback on error (tick "Make favourite requests fail" to test it), and `invalidateQueries` in `onSettled`.
- **Detail seeded from the list:** opening a product uses `initialData` from the cached list, so it opens with no loading state.

DummyJSON can't save favourites or track orders, so `src/api/favourites.js` and `src/api/orders.js` pretend to be the server (in memory, reset on refresh).

[CACHE.md](CACHE.md) has:

1. Steps to see each refetch trigger in React Query Devtools (navigating, switching tabs, offline/online), with a table to fill in.
2. A table of every query with its `staleTime`, `gcTime` and a one-line reason.
3. Network-tab steps for the browser's own cache, the `Cache-Control` headers DummyJSON sends, and a table for three responses served from memory or disk cache.

## How to run it

```bash
npm install
npm run dev
```

Click the React Query logo in the bottom corner to open the Devtools.
