import { z } from "zod"
import { pagedSchema } from "@/lib/paged-schema"

export const tradeSchema = z.object({
  id: z.number(),
  instrument: z.string(),
  instrumentType: z.enum(["Spot", "Perpetual"]),
  leverage: z.number().nullable(),
  direction: z.enum(["Long", "Short"]),
  quantity: z.number(),
  entryPrice: z.number(),
  exitPrice: z.number(),
  stopLoss: z.number().nullable(),
  netPnl: z.number(),
  rMultiple: z.number().nullable(),
  openedAt: z.iso.datetime().transform((value) => new Date(value)),
  closedAt: z.iso.datetime().transform((value) => new Date(value)),
  strategyName: z.string().nullable(),
  note: z.string().nullable(),
})

export const tradePageSchema = pagedSchema(tradeSchema)
export type Trade = z.infer<typeof tradeSchema>
export type TradePage = z.infer<typeof tradePageSchema>

export type TradeListParams = {
  search?: string
  direction?: Trade["direction"]
  withoutNote?: boolean
  strategyId?: number
  from?: Date
  to?: Date
  page?: number
  pageSize?: number
  sortBy?: "closedAt" | "netPnl" | "rMultiple" | "instrument"
  sortDirection?: "asc" | "desc"
}
