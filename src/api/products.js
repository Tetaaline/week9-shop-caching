import { client } from "./client.js"

const FIELDS = "title,price,thumbnail,category,rating"

export async function fetchProducts({ limit = 12, skip = 0 } = {}, signal) {
  const response = await client.get("/products", { params: { limit, skip, select: FIELDS }, signal })
  return response.data
}

export async function fetchProduct(id, signal) {
  const response = await client.get(`/products/${id}`, { signal })
  return response.data
}

export async function fetchCategories(signal) {
  const response = await client.get("/products/categories", { signal })
  return response.data
}

export async function fetchProductsByCategory(category, { limit = 12, skip = 0 } = {}, signal) {
  const response = await client.get(`/products/category/${category}`, {
    params: { limit, skip, select: FIELDS },
    signal,
  })
  return response.data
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
