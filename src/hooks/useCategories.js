import { useQuery } from "@tanstack/react-query"
import { categoriesQuery } from "../api/queries.js"

export function useCategories() {
  return useQuery(categoriesQuery())
}
