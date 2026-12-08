import { useQuery } from "@tanstack/react-query"
import { fetchProducts, fetchProductsByCategory } from "../api/products.js"

// Everything that changes the result (category, limit, skip) is in the key,
// so each category and page gets its own cache entry
export function productListKey({ category, limit, skip }) {
  return ["products", "list", { category, limit, skip }]
}

export function useProducts({ category, limit = 12, skip = 0 }, options = {}) {
  return useQuery({
    queryKey: productListKey({ category, limit, skip }),
    queryFn: ({ signal }) =>
      category ? fetchProductsByCategory(category, { limit, skip }, signal) : fetchProducts({ limit, skip }, signal),
    ...options,
  })
}
