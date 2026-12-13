import { apiGet } from "@/lib/api-client"
import { strategyListSchema } from "@/features/strategies/schema"

export function fetchStrategies(signal?: AbortSignal) {
  return apiGet("/strategies", strategyListSchema, { signal })
}
