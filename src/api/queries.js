import { queryOptions } from "@tanstack/react-query"
import { fetchCategories, fetchProduct, fetchProducts, fetchProductsByCategory } from "./products.js"
import { fetchOrderStatus } from "./orders.js"

const SECOND = 1000
const MINUTE = 60 * SECOND

// Key factories: every query key is built here, so keys are always spelled the same way
// and related keys can be matched together (e.g. productKeys.lists() matches every list).
export const categoryKeys = {
  all: ["categories"],
}

export const productKeys = {
  all: ["products"],
  lists: () => [...productKeys.all, "list"],
  list: (params) => [...productKeys.lists(), params],
  details: () => [...productKeys.all, "detail"],
  detail: (id) => [...productKeys.details(), id],
}

// queryOptions keeps the key, the fetch function and the cache times together in one place,
// so useQuery, prefetchQuery and getQueryData all use exactly the same settings.
export function categoriesQuery() {
  return queryOptions({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: Infinity,
    gcTime: 30 * MINUTE,
  })
}

export function productListQuery({ category, limit = 12, skip = 0 }) {
  return queryOptions({
    queryKey: productKeys.list({ category, limit, skip }),
    queryFn: ({ signal }) =>
      category ? fetchProductsByCategory(category, { limit, skip }, signal) : fetchProducts({ limit, skip }, signal),
    staleTime: 30 * SECOND,
    gcTime: 5 * MINUTE,
  })
}

// Look through every cached product list for this product
function findInLists(queryClient, id) {
  const listQueries = queryClient.getQueryCache().findAll({ queryKey: productKeys.lists() })
  for (const query of listQueries) {
    const product = query.state.data?.products.find((item) => item.id === id)
    if (product) {
      return { product, updatedAt: query.state.dataUpdatedAt }
    }
  }
  return undefined
}

export function productDetailQuery(id, queryClient) {
  return queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => fetchProduct(id, signal),
    staleTime: 2 * MINUTE,
    gcTime: 10 * MINUTE,
    // Seed the detail with the product we already have from a list, so it opens with no loading state
    initialData: () => findInLists(queryClient, id)?.product,
    // Tell React Query how old that list data is, so it still refetches when it is stale
    initialDataUpdatedAt: () => findInLists(queryClient, id)?.updatedAt,
  })
}

export const orderKeys = {
  all: ["orders"],
  status: (orderId) => [...orderKeys.all, "status", orderId],
}

export function orderStatusQuery(orderId) {
  return queryOptions({
    queryKey: orderKeys.status(orderId),
    queryFn: () => fetchOrderStatus(orderId),
    staleTime: 0,
    gcTime: 5 * MINUTE,
    // Ask again every 5 seconds, and stop once the order is delivered
    refetchInterval: (query) => (query.state.data?.status === "delivered" ? false : 5 * SECOND),
  })
}
