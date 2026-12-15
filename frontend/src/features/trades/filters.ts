import { z } from "zod"
import type { TradeListParams } from "@/features/trades/schema"

export const TRADE_FILTER_DEFAULTS = {
  view: "all",
  period: "30d",
  page: 1,
  sort: "closedAt",
  dir: "desc",
} as const
export const PAGE_SIZE = 20

export const tradeFiltersSchema = z.object({
  q: z.string().trim().min(1).optional().catch(undefined),
  view: z
    .enum(["all", "long", "short", "no-note"])
    .catch(TRADE_FILTER_DEFAULTS.view),
  strategy: z.coerce.number().int().positive().optional().catch(undefined),
  period: z
    .enum(["7d", "30d", "90d", "all"])
    .catch(TRADE_FILTER_DEFAULTS.period),
  page: z.coerce.number().int().min(1).catch(TRADE_FILTER_DEFAULTS.page),
  sort: z
    .enum(["closedAt", "netPnl", "rMultiple", "instrument"])
    .catch(TRADE_FILTER_DEFAULTS.sort),
  dir: z.enum(["asc", "desc"]).catch(TRADE_FILTER_DEFAULTS.dir),
})

export type TradeFilters = z.infer<typeof tradeFiltersSchema>

export const VIEW_LABELS: Record<TradeFilters["view"], string> = {
  all: "Wszystkie",
  long: "Long",
  short: "Short",
  "no-note": "Bez notatki",
}

export const PERIOD_LABELS: Record<TradeFilters["period"], string> = {
  "7d": "Ostatnie 7 dni",
  "30d": "Ostatnie 30 dni",
  "90d": "Ostatnie 90 dni",
  all: "Cały okres",
}

export function isUnfiltered(filters: TradeFilters): boolean {
  return (
    filters.q === undefined &&
    filters.view === "all" &&
    filters.strategy === undefined &&
    filters.period === "all"
  )
}

export function countActiveFilters(filters: TradeFilters): number {
  return [
    filters.view !== TRADE_FILTER_DEFAULTS.view,
    filters.strategy !== undefined,
    filters.period !== TRADE_FILTER_DEFAULTS.period,
  ].filter(Boolean).length
}

const PERIOD_DAYS: Record<TradeFilters["period"], number | undefined> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  all: undefined,
}

const VIEW_DIRECTION: Record<
  TradeFilters["view"],
  TradeListParams["direction"]
> = {
  all: undefined,
  long: "Long",
  short: "Short",
  "no-note": undefined,
}

function startOfDayDaysAgo(days: number): Date {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - days)
  return date
}

export function toTradeListParams(filters: TradeFilters): TradeListParams {
  const days = PERIOD_DAYS[filters.period]
  return {
    search: filters.q,
    direction: VIEW_DIRECTION[filters.view],
    withoutNote: filters.view === "no-note" ? true : undefined,
    strategyId: filters.strategy,
    from: days === undefined ? undefined : startOfDayDaysAgo(days),
    page: filters.page,
    pageSize: PAGE_SIZE,
    sortBy: filters.sort,
    sortDirection: filters.dir,
  }
}
