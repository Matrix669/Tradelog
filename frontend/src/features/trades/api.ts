import { apiGet } from "@/lib/api-client"
import { tradeListSchema } from "@/features/trades/schema"

export function fetchTrades(signal?: AbortSignal) {
  return apiGet("/api/trades", tradeListSchema, { signal })
}
