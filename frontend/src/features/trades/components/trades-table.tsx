import { useTradesQuery } from "@/features/trades/queries"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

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

  return (
    <div className="overflow-hidden rounded-card border">
      <Table className="">
        <TableHeader className="bg-muted [&_tr]:border-b-0">
          <TableRow className="text-muted-foreground">
            {TRADE_TABLE_HEADERS.map((item) => (
              <TableHead key={item}>{item}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="bg-card">
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="px-2 py-4">
                {item.instrument}
                <p className="text-ink-muted">
                  {item.instrumentType}, {item.leverage}
                </p>
              </TableCell>
              <TableCell>{item.direction}</TableCell>
              <TableCell>{item.strategyName}</TableCell>
              {/*<TableCell>{item.openedAt} {item.closedAt}</TableCell>*/}
              <TableCell />
              <TableCell>{item.quantity}</TableCell>
              <TableCell>
                {item.entryPrice} → {item.exitPrice}
              </TableCell>
              <TableCell>{item.netPnl}</TableCell>
              <TableCell>{item.note}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
