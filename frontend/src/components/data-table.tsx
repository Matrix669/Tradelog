import type { ReactNode } from "react"
import {
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  type CellData,
  type Column,
  type ReactTable,
  type RowData,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { getPageItems } from "@/lib/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  rowPaginationFeature,
})

export type DataTableFeatures = typeof dataTableFeatures

type DataTableInstance<TData extends RowData> = ReactTable<
  DataTableFeatures,
  TData
>

type DataTableHeaderProps<TData extends RowData> = {
  table: DataTableInstance<TData>
}

export function DataTableHeader<TData extends RowData>({
  table,
}: DataTableHeaderProps<TData>) {
  return (
    <TableHeader className="bg-muted [&_tr]:border-b-0">
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow
          key={headerGroup.id}
          className="*:first:pl-4 *:last:pr-4 hover:bg-transparent"
        >
          {headerGroup.headers.map((header) => (
            <TableHead
              key={header.id}
              aria-sort={getAriaSort(header.column.getIsSorted())}
              className="text-label text-muted-foreground"
            >
              {header.isPlaceholder ? null : (
                <table.FlexRender header={header} />
              )}
            </TableHead>
          ))}
        </TableRow>
      ))}
    </TableHeader>
  )
}

type DataTableProps<TData extends RowData> = {
  table: DataTableInstance<TData>
  footer?: ReactNode
}

export function DataTable<TData extends RowData>({
  table,
  footer,
}: DataTableProps<TData>) {
  return (
    <div className="overflow-hidden rounded-card border">
      <Table>
        <DataTableHeader table={table} />
        <TableBody className="bg-card">
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} className="*:first:pl-4 *:last:pr-4">
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {footer && <div className="border-t bg-card px-4 py-3">{footer}</div>}
    </div>
  )
}

type DataTablePaginationProps<TData extends RowData> = {
  table: DataTableInstance<TData>
}

export function DataTablePagination<TData extends RowData>({
  table,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.state.pagination
  const rowCount = table.getRowCount()
  const pageCount = table.getPageCount()
  const page = pageIndex + 1

  const firstRow = pageIndex * pageSize + 1
  const lastRow = Math.min(firstRow + pageSize - 1, rowCount)

  return (
    <div className="flex items-center justify-between gap-4 text-body text-muted-foreground max-sm:justify-center">
      <span
        className={cn(
          "text-caption text-muted-foreground tabular-nums",
          pageCount > 1 && "max-sm:hidden"
        )}
      >
        {firstRow}–{lastRow} z {rowCount}
      </span>
      {pageCount > 1 && (
        <nav aria-label="Strony" className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Poprzednia strona"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft />
          </Button>
          {getPageItems(page, pageCount).map((item) =>
            typeof item === "number" ? (
              <Button
                key={item}
                variant="ghost"
                size="icon-sm"
                aria-label={`Strona ${item}`}
                aria-current={item === page ? "page" : undefined}
                onClick={() => table.setPageIndex(item - 1)}
                className="text-label text-muted-foreground tabular-nums aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand max-sm:hidden"
              >
                {item}
              </Button>
            ) : (
              <span
                key={item}
                aria-hidden="true"
                className="flex size-7 items-center justify-center max-sm:hidden"
              >
                …
              </span>
            )
          )}
          <span className="px-2 text-label tabular-nums sm:hidden">
            {page} z {pageCount}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Następna strona"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  )
}

function getAriaSort(sorted: false | "asc" | "desc") {
  if (sorted === "asc") return "ascending"
  if (sorted === "desc") return "descending"
  return undefined
}

const SORT_ICONS = {
  asc: ArrowUp,
  desc: ArrowDown,
}

type DataTableSortButtonProps<
  TData extends RowData,
  TValue extends CellData,
> = {
  column: Column<DataTableFeatures, TData, TValue>
  children: ReactNode
}

export function DataTableSortButton<
  TData extends RowData,
  TValue extends CellData,
>({ column, children }: DataTableSortButtonProps<TData, TValue>) {
  const sorted = column.getIsSorted()
  const Icon = sorted ? SORT_ICONS[sorted] : ArrowUpDown

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "-mx-1 inline-flex items-center gap-1 rounded-field px-1 py-0.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        sorted && "text-foreground"
      )}
    >
      {children}
      <Icon className={cn("size-3.5", !sorted && "opacity-50")} />
    </button>
  )
}
