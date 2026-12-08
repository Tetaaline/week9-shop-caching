import { client } from "./client.js"
import { isFavourite } from "./favourites.js"

// Add the isFavourite flag from our pretend favourites server to each product
function withFavourite(product) {
  return { ...product, isFavourite: isFavourite(product.id) }
}

function listWithFavourites(data) {
  return { ...data, products: data.products.map(withFavourite) }
}

const FIELDS = "title,price,thumbnail,category,rating"

export async function fetchProducts({ limit = 12, skip = 0 } = {}, signal) {
  // No "select" here: list items need every field, so they can seed the detail cache (initialData)
  const response = await client.get("/products", { params: { limit, skip }, signal })
  return listWithFavourites(response.data)
}

export async function fetchProduct(id, signal) {
  const response = await client.get(`/products/${id}`, { signal })
  return withFavourite(response.data)
}

export async function fetchCategories(signal) {
  const response = await client.get("/products/categories", { signal })
  return response.data
}

export async function fetchProductsByCategory(category, { limit = 12, skip = 0 } = {}, signal) {
  const response = await client.get(`/products/category/${category}`, {
    params: { limit, skip },
    signal,
  })
  return listWithFavourites(response.data)
}

export async function searchProducts(query, { limit = 12, skip = 0 } = {}, signal) {
  const response = await client.get("/products/search", { params: { q: query, limit, skip, select: FIELDS }, signal })
  return response.data
}

// DummyJSON only pretends to save: it sends the new product back but doesn't store it
export async function createProduct(product) {
  const response = await client.post("/products/add", product)
  return response.data
}

export async function deleteProduct(id) {
  const response = await client.delete(`/products/${id}`)
  return response.data
}
