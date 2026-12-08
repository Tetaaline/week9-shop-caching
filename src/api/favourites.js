// DummyJSON can't remember favourites, so this file pretends to be a small server.
// The favourite ids live in memory (they reset on refresh) and each call takes a moment, like a real request.
const favouriteIds = new Set()
let failNextRequests = false

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Used by the "Make favourite requests fail" checkbox, to test the rollback
export function setFavouriteFailure(value) {
  failNextRequests = value
}

export function isFavourite(id) {
  return favouriteIds.has(id)
}

export async function toggleFavourite(id) {
  await wait(800)
  if (failNextRequests) {
    throw new Error("The server could not save your favourite")
  }
  if (favouriteIds.has(id)) {
    favouriteIds.delete(id)
  } else {
    favouriteIds.add(id)
  }
  return { id, isFavourite: favouriteIds.has(id) }
}
