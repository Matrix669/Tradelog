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
  formatPnl,
  formatPrice,
} from "@/lib/format"

const TRADE_TABLE_HEADERS = [
  "Instrument",
  "Kierunek",
  "Strategia",
  "Otwarcie i zamknięcie",
  "Wielkość",
  "Śr. cena wejścja -> wyjścia",
  "Wynik netto",
  "Dziennik",
]
export function TradeTable() {
  const { data, isPending, error } = useTradesQuery()
  if (isPending) return <p className="p-6">Ładowanie…</p>
  if (error)
    return <p className="p-6 text-destructive">Błąd: {error.message}</p>

  console.log(
    formatDateRange(new Date(2026, 9, 21, 9, 14), new Date(2026, 9, 21, 12, 26))
  )
  // "21 paź, 09:14 → 12:26"

  console.log(
    formatDateRange(new Date(2026, 9, 21, 23, 30), new Date(2026, 9, 22, 0, 30))
  )
  // "21 paź, 23:30 → 22 paź, 00:30"

  return (
    <div className="overflow-hidden rounded-card border">
      <Table className="">
        <TableHeader className="bg-muted [&_tr]:border-b-0">
          <TableRow>
            {TRADE_TABLE_HEADERS.map((item) => (
              <TableHead key={item} className="font-bold text-muted-foreground">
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

            return (
              <TableRow key={item.id}>
                <TableCell className="px-2 py-4">
                  {item.instrument}
                  <p className="text-muted-foreground">
                    {item.instrumentType}, {item.leverage}
                  </p>
                </TableCell>
                <TableCell>{item.direction}</TableCell>
                <TableCell>{item.strategyName}</TableCell>
                <TableCell>
                  {formatDateRange(item.openedAt, item.closedAt)}
                </TableCell>
                <TableCell />
                <TableCell>{item.quantity}</TableCell>
                <TableCell>
                  {formatPrice(item.entryPrice, priceDecimals)} →{" "}
                  {formatPrice(item.exitPrice, priceDecimals)}
                </TableCell>
                <TableCell>
                  <div className="grid gap-1 text-right">
                    <span className="font-bold">{formatPnl(item.netPnl)}</span>
                    <span>{item.rMultiple}</span>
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
