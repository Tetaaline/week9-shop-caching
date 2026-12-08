# Tuning the mini-shop's cache

- **staleTime:** how long data counts as "fresh". While it is fresh, React Query uses the cache and doesn't fetch again.
- **gcTime:** how long data stays in memory after no component uses it any more. After that it is deleted, and the next visit starts with a loading state.

## Every query and its cache times

All of these are set in `src/api/queries.js` with key factories and `queryOptions`.

| Query | Key | staleTime | gcTime | Why |
| --- | --- | --- | --- | --- |
| Categories | `["categories"]` | `Infinity` | 30 min | The list of categories almost never changes, so one download per visit is enough. |
| Product list (one page) | `["products", "list", { category, limit, skip }]` | 30 s | 5 min | Prices and stock can change, but going back to a page I just saw should be instant. |
| Product detail | `["products", "detail", id]` | 2 min | 10 min | One product changes rarely, and people often open the same product again. |
| Related products | `["products", "list", { category, limit: 4, skip: 0 }]` | 30 s | 5 min | Uses the same list query, so it has the same reason as the product list. |
| Order status | `["orders", "status", orderId]` | 0 | 5 min | Always want the latest status. It is polled every 5 s with `refetchInterval` and polling stops at "delivered". |
