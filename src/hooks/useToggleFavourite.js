import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toggleFavourite } from "../api/favourites.js"
import { productKeys } from "../api/queries.js"

function flipFavourite(product, id) {
  if (product.id !== id) {
    return product
  }
  return { ...product, isFavourite: !product.isFavourite }
}

export function useToggleFavourite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: toggleFavourite,

    // Optimistic update: change the heart in every cached list AND in the detail straight away
    onMutate: async (id) => {
      // Stop refetches that are on their way from overwriting our change
      await queryClient.cancelQueries({ queryKey: productKeys.all })

      // Save what the caches looked like, so we can put it back if the server says no
      const previousLists = queryClient.getQueriesData({ queryKey: productKeys.lists() })
      const previousDetail = queryClient.getQueryData(productKeys.detail(id))

      queryClient.setQueriesData({ queryKey: productKeys.lists() }, (old) => {
        if (!old) {
          return old
        }
        return { ...old, products: old.products.map((product) => flipFavourite(product, id)) }
      })
      queryClient.setQueryData(productKeys.detail(id), (old) => (old ? flipFavourite(old, id) : old))

      return { previousLists, previousDetail }
    },

    // Rollback: put every saved cache back
    onError: (error, id, saved) => {
      for (const [key, data] of saved.previousLists) {
        queryClient.setQueryData(key, data)
      }
      queryClient.setQueryData(productKeys.detail(id), saved.previousDetail)
    },

    // Success or error, ask for fresh data so the caches match what the server really saved
    onSettled: (data, error, id) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) })
    },
  })
}
