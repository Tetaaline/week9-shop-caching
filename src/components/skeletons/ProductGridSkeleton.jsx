function ProductGridSkeleton({ count = 12 }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex animate-pulse flex-col rounded-lg bg-white p-3 shadow">
          <div className="mb-2 h-32 rounded bg-gray-200" />
          <div className="mb-2 h-4 w-3/4 rounded bg-gray-200" />
          <div className="mb-2 h-3 w-1/2 rounded bg-gray-200" />
          <div className="h-7 rounded bg-gray-200" />
        </li>
      ))}
    </ul>
  )
}

export default ProductGridSkeleton
