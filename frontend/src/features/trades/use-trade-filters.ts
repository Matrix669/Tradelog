import { useSearchParams } from "react-router"
import {
  toTradeListParams,
  TRADE_FILTER_DEFAULTS,
  type TradeFilters,
  tradeFiltersSchema,
} from "@/features/trades/filters"

export function useTradeFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = tradeFiltersSchema.parse(Object.fromEntries(searchParams))
  const params = toTradeListParams(filters)

  function setFilters(
    patch: Partial<TradeFilters>,
    options?: { replace?: boolean }
  ) {
    const next: TradeFilters = {
      ...filters,
      page: TRADE_FILTER_DEFAULTS.page,
      ...patch,
    }
    const defaults: Record<string, unknown> = TRADE_FILTER_DEFAULTS
    const nextSearchParams = new URLSearchParams()
    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === defaults[key]) continue
      nextSearchParams.set(key, String(value))
    }
    setSearchParams(nextSearchParams, options)
  }

  function clearFilters() {
    setFilters({
      q: undefined,
      view: "all",
      strategy: undefined,
      period: "all",
    })
  }

  return { filters, params, setFilters, clearFilters }
}
