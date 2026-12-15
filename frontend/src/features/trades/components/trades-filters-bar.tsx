import { TradesPeriodFilter } from "@/features/trades/components/trades-period-filter"
import { TradesSearch } from "@/features/trades/components/trades-search"
import { TradesStrategyFilter } from "@/features/trades/components/trades-strategy-filter"
import { TradesViewFilter } from "@/features/trades/components/trades-view-filter"

// Każda kontrolka sama czyta i zmienia filtry przez `useTradeFilters()`,
// więc pasek tylko je układa. W K2 te same kontrolki trafią do arkusza na telefon.
export function TradesFiltersBar() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <TradesSearch className="w-64" />
      <TradesViewFilter />
      <div className="ml-auto flex items-center gap-3">
        <TradesStrategyFilter />
        <TradesPeriodFilter />
      </div>
    </div>
  )
}
