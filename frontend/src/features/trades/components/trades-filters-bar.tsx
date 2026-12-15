import { TradesFiltersSheet } from "@/features/trades/components/trades-filters-sheet"
import { TradesPeriodFilter } from "@/features/trades/components/trades-period-filter"
import { TradesSearch } from "@/features/trades/components/trades-search"
import { TradesStrategyFilter } from "@/features/trades/components/trades-strategy-filter"
import { TradesViewFilter } from "@/features/trades/components/trades-view-filter"

export function TradesFiltersBar() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <TradesSearch className="min-w-0 flex-1 md:w-64 md:flex-none" />
      <div className="md:hidden">
        <TradesFiltersSheet />
      </div>
      <div className="hidden md:block">
        <TradesViewFilter />
      </div>
      <div className="ml-auto hidden items-center gap-3 md:flex">
        <TradesStrategyFilter />
        <TradesPeriodFilter />
      </div>
    </div>
  )
}
