import { apiGet } from "@/lib/api-client"
import { tradePageSchema } from "@/features/trades/schema"

export function fetchTrades(signal?: AbortSignal) {
  return apiGet("/trades", tradePageSchema, { signal })
}
