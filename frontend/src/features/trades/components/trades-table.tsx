import {
  functionalUpdate,
  useTable,
  type PaginationState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table"
import { ChartCandlestick, CircleAlert, RotateCw, SearchX } from "lucide-react"
import {
  DataTable,
  DataTableHeader,
  DataTablePagination,
  dataTableFeatures,
} from "@/components/data-table"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import {
  TRADE_HIDDEN_COLUMNS,
  tradeColumns,
} from "@/features/trades/components/trades-columns"
import {
  isUnfiltered,
  PAGE_SIZE,
  TRADE_FILTER_DEFAULTS,
  tradeFiltersSchema,
} from "@/features/trades/filters"
import { useTradesQuery } from "@/features/trades/queries"
import type { Trade } from "@/features/trades/schema"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { cn } from "@/lib/utils"

const NO_TRADES: Trade[] = []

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

type TradesTableSkeletonProps = {
  header: React.ReactNode
}

function TradesTableSkeleton({ header }: TradesTableSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-card border">
      <span className="sr-only">Ładowanie transakcji…</span>

      <Table aria-hidden="true" inert>
        {header}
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
  const { filters, params, setFilters, clearFilters } = useTradeFilters()
  const { data, isPending, error, refetch } = useTradesQuery(params)

  const sorting: SortingState = [
    { id: filters.sort, desc: filters.dir === "desc" },
  ]
  const pagination: PaginationState = {
    pageIndex: filters.page - 1,
    pageSize: PAGE_SIZE,
  }

  function handleSortingChange(updater: Updater<SortingState>) {
    const [next] = functionalUpdate(updater, sorting)
    if (!next) {
      setFilters({
        sort: TRADE_FILTER_DEFAULTS.sort,
        dir: TRADE_FILTER_DEFAULTS.dir,
      })
      return
    }
    setFilters({
      sort: tradeFiltersSchema.shape.sort.parse(next.id),
      dir: next.desc ? "desc" : "asc",
    })
  }

  function handlePaginationChange(updater: Updater<PaginationState>) {
    const next = functionalUpdate(updater, pagination)
    setFilters({ page: next.pageIndex + 1 })
  }

  const table = useTable({
    features: dataTableFeatures,
    columns: tradeColumns,
    data: data?.items ?? NO_TRADES,
    getRowId: (trade) => String(trade.id),
    initialState: { columnVisibility: TRADE_HIDDEN_COLUMNS },
    state: { sorting, pagination },
    onSortingChange: handleSortingChange,
    onPaginationChange: handlePaginationChange,
    manualSorting: true,
    manualPagination: true,
    rowCount: data?.totalCount,
    enableMultiSort: false,
  })

  if (isPending)
    return <TradesTableSkeleton header={<DataTableHeader table={table} />} />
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

  if (data.items.length === 0 && data.totalCount > 0) {
    return (
      <Empty className="rounded-card border border-solid bg-card">
        <EmptyHeader>
          <EmptyTitle className="text-card-title">
            Ta strona jest pusta
          </EmptyTitle>
          <EmptyDescription>
            Transakcje pasujące do filtrów są na wcześniejszych stronach
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={() => setFilters({ page: 1 })}>
            Przejdź do pierwszej strony
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (data.items.length === 0 && !isUnfiltered(filters)) {
    return (
      <Empty className="rounded-card border border-solid bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-brand-soft text-brand">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle className="text-card-title">
            Brak transakcji dla tych filtrów
          </EmptyTitle>
          <EmptyDescription>
            Zmień wyszukiwanie, kierunek, strategię albo okres
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={clearFilters}>
            Wyczyść filtry
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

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
    <div className="flex flex-col gap-4">
      <DataTable table={table} />
      <DataTablePagination table={table} />
    </div>
  )
}
