// A fake order API: DummyJSON has no order tracking, so each call moves the order one step forward
const STEPS = ["placed", "packed", "shipped", "delivered"]
let callCount = 0

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchOrderStatus(orderId) {
  await wait(300)
  const status = STEPS[Math.min(callCount, STEPS.length - 1)]
  callCount = callCount + 1
  return { orderId, status, checkedAt: new Date().toLocaleTimeString() }
}

export const ORDER_STEPS = STEPS
