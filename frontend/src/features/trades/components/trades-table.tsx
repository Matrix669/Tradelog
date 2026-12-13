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
import { ChartCandlestick, CircleAlert, PlusIcon, RotateCw } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { useTradeFilters } from "@/features/trades/use-trade-filters"

const TRADE_TABLE_HEADERS = [
  { label: "Instrument" },
  { label: "Kierunek" },
  { label: "Strategia" },
  { label: "Otwarcie i zamknięcie" },
  { label: "Wielkość", className: "text-right" },
  { label: "Śr. cena wejścia → wyjścia", className: "text-right" },
  { label: "Wynik netto", className: "text-right" },
  { label: "Dziennik" },
]

function TradesTableHeader() {
  return (
    <TableHeader className="bg-muted [&_tr]:border-b-0">
      <TableRow className="*:first:pl-4 *:last:pr-4">
        {TRADE_TABLE_HEADERS.map((item) => (
          <TableHead
            key={item.label}
            className={cn("text-label text-muted-foreground", item.className)}
          >
            {item.label}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

const SKELETON_ROW_COUNT = 6

type SkeletonStackProps = {
  widths: string[]
  alignEnd?: boolean
}

function SkeletonStack({ widths, alignEnd = false }: SkeletonStackProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", alignEnd && "items-end")}>
      {widths.map((width, index) => (
        <Skeleton
          key={index}
          className={cn("rounded-field", index === 0 ? "h-4" : "h-3", width)}
        />
      ))}
    </div>
  )
}

function TradesTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border">
      <span className="sr-only">Ładowanie transakcji…</span>
      <Table aria-hidden="true">
        <TradesTableHeader />
        <TableBody className="bg-card">
          {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
            <TableRow key={index} className="hover:bg-transparent">
              <TableCell className="p-4">
                <SkeletonStack widths={["w-32", "w-20"]} />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-12 rounded-field" />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-36"]} />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-40", "w-16"]} />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-16"]} alignEnd />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-36"]} alignEnd />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-24", "w-10"]} alignEnd />
              </TableCell>
              <TableCell>
                <SkeletonStack widths={["w-44"]} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function TradesTable() {
  const { params } = useTradeFilters()
  const { data, isPending, error, refetch } = useTradesQuery(params)
  if (isPending) return <TradesTableSkeleton />
  if (!data)
    return (
      <Empty className="rounded-card border border-solid bg-card py-12 text-center">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleAlert className="size-6 text-warning" />
          </EmptyMedia>
          <EmptyTitle className="text-card-title">
            Nie udało się pobrać transakcji
          </EmptyTitle>
          <EmptyDescription className="text-muted-foreground">
            Sprawdź połączenie i spróbuj ponownie
          </EmptyDescription>
          {import.meta.env.DEV && (
            <EmptyDescription className="text-caption">
              | DEV: {error?.message}
            </EmptyDescription>
          )}
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={() => refetch()}>
            <RotateCw className="size-4" />
            Spróbuj ponownie
          </Button>
        </EmptyContent>
      </Empty>
    )

  if (data.items.length === 0) {
    return (
      <Empty className="rounded-card border border-solid bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-brand-soft text-brand">
            <ChartCandlestick />
          </EmptyMedia>
          <EmptyTitle className="text-card-title">
            Nie masz jeszcze transakcji
          </EmptyTitle>
          <EmptyDescription>
            Podłącz konto giełdy, a pobierzemy historię z ostatnich 3 miesięcy
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="overflow-hidden rounded-card border">
      <Table>
        <TradesTableHeader />
        <TableBody className="bg-card">
          {data.items.map((item) => {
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
                <TableCell className="text-right">
                  {formatQuantity(item.quantity, getBaseAsset(item.instrument))}
                </TableCell>
                <TableCell className="text-right">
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
                <TableCell>
                  <div className="max-w-56 truncate">
                    {item.note ?? (
                      <span className="flex items-center gap-1 text-body-strong text-warning">
                        <PlusIcon className="size-4" /> Dodaj notatkę
                      </span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
