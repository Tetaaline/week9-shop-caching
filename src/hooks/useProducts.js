import { useQuery } from "@tanstack/react-query"
import { productListQuery } from "../api/queries.js"

export function useProducts(params, options = {}) {
  return useQuery({ ...productListQuery(params), ...options })
}
