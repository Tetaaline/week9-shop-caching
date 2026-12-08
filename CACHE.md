# Tuning the mini-shop's cache

- **staleTime:** how long data counts as "fresh". While it is fresh, React Query uses the cache and doesn't fetch again.
- **gcTime:** how long data stays in memory after no component uses it any more. After that it is deleted, and the next visit starts with a loading state.

## 1. Refetches I saw in React Query Devtools

### How to watch

1. Run `npm run dev` and open the app.
2. Click the React Query logo in the bottom corner to open the **Devtools**. Each row is one query: its key, its status (fresh / stale / fetching / inactive) and how many components use it.
3. Also open the browser DevTools → **Network** tab, filtered to **Fetch/XHR**, to see each real request.
4. Do each action below and write down what happened.

| Trigger | Steps | What I expect | What I saw |
| --- | --- | --- | --- |
| Navigating (mount) | Pick a category, wait 30 s, pick "All products" again | The list is stale after 30 s, so it shows the cached page instantly **and** refetches it in the background ("Refreshing…" badge) | _(fill in)_ |
| Navigating within 30 s | Pick a category, then go back to "All products" straight away | Still fresh: shown from the cache, **no** request | _(fill in)_ |
| Switching tabs (window focus) | Wait 30 s, switch to another browser tab, come back | Every stale query on screen refetches (`refetchOnWindowFocus`) | _(fill in)_ |
| Offline → online | Network tab → Offline, wait 30 s, then back to No throttling | Stale queries refetch when the connection comes back (`refetchOnReconnect`) | _(fill in)_ |
| Polling | Watch the order status widget | One request every 5 s until "delivered", then the requests stop | _(fill in)_ |
| Mutation (♥) | Click a heart | The heart changes at once; after the save, `onSettled` invalidates the lists and the detail, and they refetch | _(fill in)_ |
| Categories | Do all of the above | `["categories"]` never refetches, because its `staleTime` is `Infinity` | _(fill in)_ |

## 2. Every query and its cache times

All of these are set in `src/api/queries.js` with key factories and `queryOptions`.

| Query | Key | staleTime | gcTime | Why |
| --- | --- | --- | --- | --- |
| Categories | `["categories"]` | `Infinity` | 30 min | The list of categories almost never changes, so one download per visit is enough. |
| Product list (one page) | `["products", "list", { category, limit, skip }]` | 30 s | 5 min | Prices and stock can change, but going back to a page I just saw should be instant. |
| Product detail | `["products", "detail", id]` | 2 min | 10 min | One product changes rarely, and people often open the same product again. |
| Related products | `["products", "list", { category, limit: 4, skip: 0 }]` | 30 s | 5 min | Uses the same list query, so it has the same reason as the product list. |
| Order status | `["orders", "status", orderId]` | 0 | 5 min | Always want the latest status. It is polled every 5 s with `refetchInterval` and polling stops at "delivered". |

### Other cache features used

- **Optimistic ♥ favourite:** `onMutate` flips the heart in every cached list **and** in the detail at once, `onError` puts the saved copies back, and `onSettled` invalidates both so they refetch. DummyJSON can't store favourites, so `src/api/favourites.js` pretends to be the server (in memory, resets on refresh). Tick "Make favourite requests fail" to see the rollback.
- **initialData from the list cache:** opening a product looks for it in the cached lists first, so the detail opens with no loading state. `initialDataUpdatedAt` tells React Query how old that data is, so it still refetches when stale.

## 3. The browser's own HTTP cache (Network tab)

React Query's cache lives in JavaScript memory. The browser has a **separate** cache, controlled by the server's `Cache-Control` header. In the Network tab, the **Size** column says **(memory cache)** or **(disk cache)** when the browser didn't download a file again.

### Steps

1. Open DevTools → **Network**. Make sure **Disable cache** is **not** ticked.
2. Load the page, then reload it (F5).
3. Look at the **Size** column. Find three responses that say `(memory cache)` or `(disk cache)`. Try the product images (filter **Img**), the JS/CSS files and the fonts.
4. Click one request from `dummyjson.com` → **Headers** → **Response Headers**, and find `Cache-Control`.

### What I checked with curl (December 2026)

| URL | Cache-Control | Other headers |
| --- | --- | --- |
| `https://dummyjson.com/products/1` | `no-store` | `ETag`, `Age` |
| `https://dummyjson.com/products?limit=12&skip=0` | _(none sent)_ | `ETag` |
| `https://cdn.dummyjson.com/.../thumbnail.webp` (product image) | `public, max-age=0, no-store` | `ETag`, `Age` |

`no-store` tells the browser **not** to keep a copy, so DummyJSON's JSON and images are normally downloaded again on reload. That is one reason React Query's own cache is useful here. If you find fewer than three cached responses, that header is why.

### Three responses I saw served from cache

| # | Request | Size column | Why it was cached |
| --- | --- | --- | --- |
| 1 | _(fill in)_ | _(memory cache / disk cache)_ | _(fill in)_ |
| 2 | _(fill in)_ | _(memory cache / disk cache)_ | _(fill in)_ |
| 3 | _(fill in)_ | _(memory cache / disk cache)_ | _(fill in)_ |

**Cache-Control header I found:** _(paste one from the Headers panel)_
