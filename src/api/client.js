import axios from "axios"

export const client = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 10000,
})

// Log every request while developing, so we can see what is being fetched
client.interceptors.request.use((config) => {
  if (import.meta.env.DEV) {
    console.log("[api]", config.method.toUpperCase(), config.url, config.params || "")
  }
  return config
})

// Turn any failure into one clear message the UI can show
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }
    if (error.response) {
      error.message = error.response.data?.message || `Server error (${error.response.status})`
    } else if (error.request) {
      error.message = "No response from the server. Check your internet connection."
    }
    return Promise.reject(error)
  }
)
