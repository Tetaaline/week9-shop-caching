import { useQuery } from "@tanstack/react-query"
import { orderStatusQuery } from "../api/queries.js"
import { ORDER_STEPS } from "../api/orders.js"

function OrderStatus({ orderId }) {
  const { data, isPending } = useQuery(orderStatusQuery(orderId))

  if (isPending) {
    return <p className="rounded-lg bg-white p-4 shadow">Checking order #{orderId}...</p>
  }

  const currentIndex = ORDER_STEPS.indexOf(data.status)
  const delivered = data.status === "delivered"

  return (
    <section className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 text-lg font-semibold">Order #{orderId} status</h2>
      <ol className="mb-2 flex flex-wrap gap-2">
        {ORDER_STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={step === data.status ? "step" : undefined}
            className={`rounded-full px-3 py-1 text-sm capitalize ${
              index <= currentIndex ? "bg-green-600 text-white" : "bg-gray-200"
            }`}
          >
            {step}
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="text-sm text-gray-600">
        {delivered ? "Delivered! Stopped checking." : "Checking every 5 seconds..."} (last check {data.checkedAt})
      </p>
    </section>
  )
}

export default OrderStatus
