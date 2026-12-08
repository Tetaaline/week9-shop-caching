import { useState } from "react"

function AddProductForm({ onAdd }) {
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    if (title.trim() === "" || price === "") {
      setError("Please enter a title and a price.")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onAdd({ title: title.trim(), price: Number(price) })
      setTitle("")
      setPrice("")
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 rounded-lg bg-white p-4 shadow">
      <h2 className="text-lg font-semibold">Add product</h2>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-sm">
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Price ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="w-28 rounded border p-2"
          />
        </label>
        <button type="submit" disabled={saving} className="rounded bg-green-600 px-3 py-2 text-white disabled:opacity-50">
          {saving ? "Adding..." : "Add"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <p className="text-xs text-gray-500">
        Note: DummyJSON only pretends to save. The new product is shown here but is gone after a refresh.
      </p>
    </form>
  )
}

export default AddProductForm
