import { useTradesQuery } from "@/features/trades/queries"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  countDecimals,
  formatDateRange,
  formatDuration,
  formatPnl,
  formatPrice,
  formatQuantity,
  formatR,
} from "@/lib/format"
import {
  formatInstrumentType,
  getBaseAsset,
} from "@/features/trades/instrument"
import { cn } from "@/lib/utils"
import { DirectionBadge } from "@/features/trades/components/direction-badge"

const TRADE_TABLE_HEADERS = [
  "Instrument",
  "Kierunek",
  "Strategia",
  "Otwarcie i zamknięcie",
  "Wielkość",
  "Śr. cena wejścia → wyjścia",
  "Wynik netto",
  "Dziennik",
]

export function TradeTable() {
  const { data, isPending, error } = useTradesQuery()
  if (isPending) return <p className="p-6">Ładowanie…</p>
  if (error)
    return <p className="p-6 text-destructive">Błąd: {error.message}</p>

  return (
    <div className="overflow-hidden rounded-card border">
      <Table>
        <TableHeader className="bg-muted [&_tr]:border-b-0">
          <TableRow className="*:first:pl-4 *:last:pr-4">
            {TRADE_TABLE_HEADERS.map((item) => (
              <TableHead
                key={item}
                className="text-label text-muted-foreground"
              >
                {item}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="bg-card">
          {data.map((item) => {
            const priceDecimals = Math.max(
              countDecimals(item.entryPrice),
              countDecimals(item.exitPrice)
            )

            const isProfit = item.netPnl > 0
            const isLoss = item.netPnl < 0
            return (
              <TableRow key={item.id}>
                <TableCell className="p-4">
                  {item.instrument}
                  <p className="text-caption text-muted-foreground">
                    {formatInstrumentType(item.instrumentType, item.leverage)}
                  </p>
                </TableCell>
                <TableCell>
                  <DirectionBadge direction={item.direction} />
                </TableCell>
                <TableCell>
                  {item.strategyName ?? (
                    <span className="text-muted-foreground">Brak</span>
                  )}
                </TableCell>
                <TableCell>
                  {formatDateRange(item.openedAt, item.closedAt)}
                  <p className="text-label text-muted-foreground">
                    {formatDuration(item.openedAt, item.closedAt)}
                  </p>
                </TableCell>
                <TableCell>
                  {formatQuantity(item.quantity, getBaseAsset(item.instrument))}
                </TableCell>
                <TableCell>
                  {formatPrice(item.entryPrice, priceDecimals)} →{" "}
                  {formatPrice(item.exitPrice, priceDecimals)}
                </TableCell>
                <TableCell>
                  <div
                    className={cn(
                      "grid gap-1 text-right",
                      isProfit && "text-profit",
                      isLoss && "text-loss"
                    )}
                  >
                    <span className="text-body-strong">
                      {formatPnl(item.netPnl)}
                    </span>
                    <span className="text-caption">
                      {formatR(item.rMultiple)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{item.note}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
