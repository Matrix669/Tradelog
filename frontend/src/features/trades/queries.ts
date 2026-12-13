import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { fetchTrades } from "@/features/trades/api"
import type { TradeListParams } from "@/features/trades/schema"

export const tradeKeys = {
  all: ["trades"] as const,
  list: (params: TradeListParams) =>
    [...tradeKeys.all, "list", params] as const,
  detail: (id: number) => [...tradeKeys.all, "detail", id] as const,
}

export function useTradesQuery(params: TradeListParams) {
  return useQuery({
    queryKey: tradeKeys.list(params),
    queryFn: ({ signal }) => fetchTrades(params, signal),
    placeholderData: keepPreviousData,
  })
}
