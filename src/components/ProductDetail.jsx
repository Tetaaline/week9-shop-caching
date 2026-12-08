import { useProduct } from "../hooks/useProduct.js"
import { useProducts } from "../hooks/useProducts.js"
import { useToggleFavourite } from "../hooks/useToggleFavourite.js"

function ProductDetail({ id, onClose }) {
  const { data: product, isPending, isError, error } = useProduct(id)
  const favouriteMutation = useToggleFavourite()
  // Dependent query: it waits (enabled: false) until the product has loaded and we know its category
  const related = useProducts({ category: product?.category, limit: 4, skip: 0 }, { enabled: Boolean(product) })

  let content
  if (isPending) {
    content = <p>Loading product...</p>
  } else if (isError) {
    content = <p role="alert" className="text-red-700">{error.message}</p>
  } else {
    content = (
      <>
        <div className="flex flex-col gap-4 sm:flex-row">
          <img src={product.thumbnail} alt={product.title} className="h-40 w-40 rounded object-contain" />
          <div>
            <h2 className="text-2xl font-bold">
              {product.title}{" "}
              <button
                type="button"
                onClick={() => favouriteMutation.mutate(product.id)}
                aria-pressed={product.isFavourite}
                aria-label={product.isFavourite ? "Remove from favourites" : "Add to favourites"}
                className="text-red-600"
              >
                {product.isFavourite ? "♥" : "♡"}
              </button>
            </h2>
            <p className="text-gray-500">
              {product.category} · ★ {product.rating}
            </p>
            <p className="my-2">{product.description}</p>
            <p className="text-xl font-bold">${product.price}</p>
          </div>
        </div>
        <h3 className="mt-4 font-semibold">More in {product.category}</h3>
        {related.isPending ? (
          <p className="text-sm">Loading...</p>
        ) : (
          <ul className="list-inside list-disc text-sm">
            {related.data?.products.map((item) => (
              <li key={item.id}>{item.title}</li>
            ))}
          </ul>
        )}
      </>
    )
  }

  return (
    <section className="relative rounded-lg bg-white p-4 shadow-lg">
      <button type="button" onClick={onClose} aria-label="Close details" className="absolute top-2 right-3 text-xl">
        ✕
      </button>
      {content}
    </section>
  )
}

export default ProductDetail
