import type { z } from "zod"
import type { tradePageSchema, tradeSchema } from "@/features/trades/schema"

type TradeJson = z.input<typeof tradeSchema>
type TradePageJson = z.input<typeof tradePageSchema>

let nextId = 1

export function makeTrade(overrides: Partial<TradeJson> = {}): TradeJson {
  return {
    id: nextId++,
    instrument: "BTC-USDT-SWAP",
    instrumentType: "Perpetual",
    leverage: 10,
    direction: "Long",
    quantity: 0.1,
    entryPrice: 60_000,
    exitPrice: 61_000,
    stopLoss: 59_000,
    netPnl: 100,
    rMultiple: 1,
    openedAt: "2026-12-01T11:00:00Z",
    closedAt: "2026-12-01T12:00:00Z",
    strategyName: null,
    note: null,
    ...overrides,
  }
}

export function makeTradePage(
  items: TradeJson[],
  overrides: Partial<TradePageJson> = {}
): TradePageJson {
  return {
    items,
    totalCount: items.length,
    page: 1,
    pageSize: 20,
    ...overrides,
  }
}
