import { useQuery } from "@tanstack/react-query"
import { fetchTrades } from "@/features/trades/api"

export const tradeKeys = {
  all: ["trades"] as const,
  list: () => [...tradeKeys.all, "list"] as const,
  detail: (id: number) => [...tradeKeys.all, "detail", id] as const,
}

export function useTradesQuery() {
  return useQuery({
    queryKey: tradeKeys.list(),
    queryFn: ({ signal }) => fetchTrades(signal),
  })
}
