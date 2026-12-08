import { useQuery } from "@tanstack/react-query"
import { productDetailQuery } from "../api/queries.js"

export function useProduct(id) {
  return useQuery(productDetailQuery(id))
}
