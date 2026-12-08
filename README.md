# Mini-shop with React Query

**Class session:** Week 9 – Day 3: TanStack React Query

**Author:** Teta Aline

## What it does

The Week 9 Day 1 mini-shop (DummyJSON products), moved from `useEffect` fetching to **TanStack React Query**:

- One `QueryClient` created at module level, with `QueryClientProvider` and React Query Devtools (`src/main.jsx`).
- The product list uses `useQuery`: a skeleton while `isPending`, and a "Refreshing…" badge while `isFetching`.
- The category and page are part of the list's query key: `["products", "list", { category, limit, skip }]`.
- `useProduct(id)` uses the key `["products", "detail", id]`.
- "More in this category" is a **dependent query**: it only runs (`enabled`) once the product has loaded.
- "Add product" uses `useMutation` and puts the new product at the top of the cached list with `setQueryData`.
- Delete uses `useMutation` with an optimistic update and rollback.
- The category and page are still kept in the URL (`?category=...&page=...`).

**Note:** DummyJSON only simulates saving, so added and deleted products are not really stored.

See [NOTES.md](NOTES.md) for the fetching code before and after.

## How to run it

```bash
npm install
npm run dev
```

Click the React Query logo in the bottom corner to open the Devtools.
