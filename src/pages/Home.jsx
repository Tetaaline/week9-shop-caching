import { useEffect, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createProduct, deleteProduct } from "../api/products.js"
import { useCategories } from "../hooks/useCategories.js"
import { useProducts } from "../hooks/useProducts.js"
import { productKeys } from "../api/queries.js"
import ProductCard from "../components/ProductCard.jsx"
import ProductDetail from "../components/ProductDetail.jsx"
import ProductGridSkeleton from "../components/skeletons/ProductGridSkeleton.jsx"
import AddProductForm from "../components/AddProductForm.jsx"
import OrderStatus from "../components/OrderStatus.jsx"
import { useToggleFavourite } from "../hooks/useToggleFavourite.js"
import { setFavouriteFailure } from "../api/favourites.js"

const PAGE_SIZE = 12

// Read ?category= and ?page= from the address bar
function readUrl() {
  const params = new URLSearchParams(window.location.search)
  return {
    category: params.get("category") || "",
    page: Number(params.get("page")) || 1,
  }
}

function Home() {
  const [filters, setFilters] = useState(readUrl)
  const { category, page } = filters
  const [selectedId, setSelectedId] = useState(null)

  // Two separate queries: React Query starts both at once, so no Promise.all is needed
  const categoriesQuery = useCategories()
  const listParams = { category, limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }
  const productsQuery = useProducts(listParams)

  const queryClient = useQueryClient()
  const addMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: (created) => {
      // DummyJSON gives every new product id 195, so we make our own id to keep the keys unique
      const product = { ...created, id: Date.now(), category: "new" }
      // Put the new product at the top of the cached list, without fetching again
      queryClient.setQueryData(productKeys.list(listParams), (old) => {
        if (!old) {
          return old
        }
        return { ...old, products: [product, ...old.products], total: old.total + 1 }
      })
    },
  })

  // Optimistic delete: remove the card from the cache straight away, put it back if the server says no
  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onMutate: async (id) => {
      const key = productKeys.list(listParams)
      // Stop a refetch that is on its way from overwriting our change
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData(key)
      queryClient.setQueryData(key, (old) => ({
        ...old,
        products: old.products.filter((product) => product.id !== id),
      }))
      // Whatever we return here comes back to onError, so we can roll back
      return { key, previous }
    },
    onError: (error, id, saved) => {
      queryClient.setQueryData(saved.key, saved.previous)
    },
  })

  const favouriteMutation = useToggleFavourite()
  const [failFavourites, setFailFavourites] = useState(false)

  function handleFailChange(checked) {
    setFailFavourites(checked)
    setFavouriteFailure(checked)
  }

  // The Back and Forward buttons change the URL, so read it again
  useEffect(() => {
    function handlePopState() {
      setFilters(readUrl())
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  function updateFilters(next) {
    const params = new URLSearchParams()
    if (next.category) {
      params.set("category", next.category)
    }
    if (next.page > 1) {
      params.set("page", next.page)
    }
    const query = params.toString()
    window.history.pushState(null, "", query ? "?" + query : window.location.pathname)
    setFilters(next)
  }

  const total = productsQuery.data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">Mini-shop with React Query</h1>
        {/* isFetching is true for background refetches too, not only the first load */}
        {productsQuery.isFetching && !productsQuery.isPending && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-800">Refreshing…</span>
        )}
      </div>

      <OrderStatus orderId={1001} />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={failFavourites} onChange={(event) => handleFailChange(event.target.checked)} />
        Make favourite requests fail (to test the rollback)
      </label>
      {favouriteMutation.isError && (
        <p role="alert" className="rounded border border-yellow-300 bg-yellow-50 p-3 text-yellow-800">
          {favouriteMutation.error.message}. The heart was put back.
        </p>
      )}

      <label className="flex max-w-xs flex-col gap-1 text-sm">
        Category
        <select
          value={category}
          onChange={(event) => updateFilters({ category: event.target.value, page: 1 })}
          className="rounded border p-2"
        >
          <option value="">All products</option>
          {categoriesQuery.data?.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <AddProductForm onAdd={(newProduct) => addMutation.mutateAsync(newProduct)} />

      {selectedId !== null && <ProductDetail id={selectedId} onClose={() => setSelectedId(null)} />}

      {deleteMutation.isError && (
        <p role="alert" className="rounded border border-yellow-300 bg-yellow-50 p-3 text-yellow-800">
          Could not delete: {deleteMutation.error.message}. The product was put back.
        </p>
      )}

      {productsQuery.isPending && <ProductGridSkeleton count={PAGE_SIZE} />}

      {productsQuery.isError && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {productsQuery.error.message}
        </p>
      )}

      {productsQuery.isSuccess && (
        <>
          <p className="text-sm text-gray-600">{total} products</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {productsQuery.data.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={setSelectedId}
                onDelete={(id) => deleteMutation.mutate(id)}
                onToggleFavourite={(id) => favouriteMutation.mutate(id)}
              />
            ))}
          </ul>
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => updateFilters({ category, page: page - 1 })}
              disabled={page <= 1}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => updateFilters({ category, page: page + 1 })}
              disabled={page >= totalPages}
              className="rounded border bg-white px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        </>
      )}
    </main>
  )
}

export default Home
