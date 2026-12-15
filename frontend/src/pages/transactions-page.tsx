import { TradesFiltersBar } from "@/features/trades/components/trades-filters-bar"
import { TradesTable } from "@/features/trades/components/trades-table"

export function TransactionsPage() {
  return (
    <div className="flex flex-col gap-4">
      <TradesFiltersBar />
      <TradesTable />
    </div>
  )
}
