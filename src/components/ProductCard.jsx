function ProductCard({ product, onOpen, onDelete, onToggleFavourite }) {
  return (
    <li className="flex flex-col rounded-lg bg-white p-3 shadow">
      {product.thumbnail ? (
        <img src={product.thumbnail} alt={product.title} className="mb-2 h-32 w-full rounded object-contain" />
      ) : (
        <div className="mb-2 flex h-32 items-center justify-center rounded bg-gray-100 text-sm text-gray-500">No image</div>
      )}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{product.title}</h3>
        {onToggleFavourite && (
          <button
            type="button"
            onClick={() => onToggleFavourite(product.id)}
            aria-pressed={product.isFavourite}
            aria-label={product.isFavourite ? "Remove from favourites" : "Add to favourites"}
            className="text-xl text-red-600"
          >
            {product.isFavourite ? "♥" : "♡"}
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500">{product.category}</p>
      <p className="mb-2 font-bold">${product.price}</p>
      <div className="mt-auto flex gap-2">
        <button type="button" onClick={() => onOpen(product.id)} className="flex-1 rounded bg-blue-600 px-3 py-1 text-white">
          Details
        </button>
        {onDelete && (
          <button type="button" onClick={() => onDelete(product.id)} className="rounded bg-red-600 px-3 py-1 text-white">
            Delete
          </button>
        )}
      </div>
    </li>
  )
}

export default ProductCard
