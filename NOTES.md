# Fetching code: before vs after React Query

## Before (Week 9 Day 1): `useEffect` + `useState`

```jsx
export function useProduct(id) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchProduct(id, controller.signal)
        setData(result)
      } catch (err) {
        if (err.name !== "CanceledError") {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [id])

  return { data, loading, error }
}
```

## After: `useQuery`

```jsx
export function useProduct(id) {
  return useQuery({
    queryKey: ["products", "detail", id],
    queryFn: ({ signal }) => fetchProduct(id, signal),
  })
}
```

## What changed

| | Before | After |
| --- | --- | --- |
| Lines for one fetch hook | about 30 | about 6 |
| Loading / error state | 3 `useState`s written by hand | `isPending`, `isError`, `isFetching`, `error` given to us |
| Cancelling old requests | `AbortController` + cleanup by hand | React Query passes a `signal` and cancels for us |
| Cache | None: every category or page change downloads again | Each query key is cached; going back to a page is instant |
| Two components need the same data | Two requests | One request, shared |
| Loading two things at once | `Promise.all` in the Effect | Two `useQuery` calls run in parallel by themselves |
| Waiting for one request before another | Separate child component | `enabled: Boolean(product)` (dependent query) |
| Refreshing old data | Never, unless I write it | Refetches stale data on window focus, reconnect and remount |
| Adding a product | `setProducts([product, ...current])` | `useMutation` + `queryClient.setQueryData(key, ...)` |
| Optimistic delete | Save a copy of the state, restore it in `catch` | `onMutate` saves and updates the cache, `onError` rolls back |
| Seeing what is going on | `console.log` | React Query Devtools shows every query, its key and its status |

## Keys I use

- `["categories"]`: the category list.
- `["products", "list", { category, limit, skip }]`: one page of products. Because the category and the page are in the key, each one is cached on its own.
- `["products", "detail", id]`: one product.

## Things to know

- The `QueryClient` is created **once**, outside any component, in `main.jsx`. If it were created inside a component, the cache would be thrown away.
- `staleTime` is 30 seconds. After that, a refetch (for example when I come back to the tab) replaces the list with what DummyJSON really has, so a product I added disappears. DummyJSON only pretends to save.
