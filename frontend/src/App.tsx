import { useTradesQuery } from "@/features/trades/queries"

export function App() {
  const { data, isPending, error } = useTradesQuery()
  if (isPending) return <p className="p-6">Ładowanie…</p>
  if (error)
    return <p className="p-6 text-destructive">Błąd: {error.message}</p>
  return (
    <div className="p-6">
      <p>Transakcji: {data.length}</p>
      <p>Pierwsza: {data[0]?.instrument}</p>
    </div>
  )
}

export default App
