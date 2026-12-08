import { useQuery, useQueryClient } from "@tanstack/react-query"
import { productDetailQuery } from "../api/queries.js"

export function useProduct(id) {
  const queryClient = useQueryClient()
  return useQuery(productDetailQuery(id, queryClient))
}
