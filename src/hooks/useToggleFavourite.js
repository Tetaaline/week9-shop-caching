import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toggleFavourite } from "../api/favourites.js"
import { productKeys } from "../api/queries.js"

export function useToggleFavourite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: toggleFavourite,
    onSettled: (data, error, id) => {
      // Ask for fresh data so the lists and the detail show what the server saved
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) })
    },
  })
}
