import { apiGet } from "@/lib/api-client"
import { type TradeListParams, tradePageSchema } from "@/features/trades/schema"

export function fetchTrades(params: TradeListParams, signal?: AbortSignal) {
  return apiGet("/trades", tradePageSchema, { signal, params })
}
