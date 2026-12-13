import { useQuery } from "@tanstack/react-query"
import { fetchStrategies } from "@/features/strategies/api"

export const strategyKeys = {
  all: ["strategies"] as const,
  list: () => [...strategyKeys.all, "list"] as const,
}

export function useStrategiesQuery() {
  return useQuery({
    queryKey: strategyKeys.list(),
    queryFn: ({ signal }) => fetchStrategies(signal),
    staleTime: Infinity,
  })
}
