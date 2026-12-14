import { createColumnHelper } from "@tanstack/react-table"
import { PlusIcon } from "lucide-react"
import {
  DataTableSortButton,
  type DataTableFeatures,
} from "@/components/data-table"
import { DirectionBadge } from "@/features/trades/components/direction-badge"
import {
  formatInstrumentType,
  getBaseAsset,
} from "@/features/trades/instrument"
import type { Trade } from "@/features/trades/schema"
import {
  countDecimals,
  formatDateRange,
  formatDuration,
  formatPnl,
  formatPrice,
  formatQuantity,
  formatR,
} from "@/lib/format"
import { cn } from "@/lib/utils"

const column = createColumnHelper<DataTableFeatures, Trade>()

export const tradeColumns = column.columns([
  column.accessor("instrument", {
    sortDescFirst: false,
    header: ({ column }) => (
      <DataTableSortButton column={column}>Instrument</DataTableSortButton>
    ),
    cell: ({ row }) => (
      <div className="grid">
        <span>{row.original.instrument}</span>
        <span className="text-caption text-muted-foreground">
          {formatInstrumentType(
            row.original.instrumentType,
            row.original.leverage
          )}
        </span>
      </div>
    ),
  }),
  column.accessor("direction", {
    enableSorting: false,
    header: "Kierunek",
    cell: ({ row }) => <DirectionBadge direction={row.original.direction} />,
  }),
  column.accessor("strategyName", {
    enableSorting: false,
    header: "Strategia",
    cell: ({ row }) =>
      row.original.strategyName ?? (
        <span className="text-muted-foreground">Brak</span>
      ),
  }),
  column.accessor("closedAt", {
    sortDescFirst: true,
    header: ({ column }) => (
      <DataTableSortButton column={column}>
        Otwarcie i zamknięcie
      </DataTableSortButton>
    ),
    cell: ({ row }) => (
      <div className="grid">
        <span>
          {formatDateRange(row.original.openedAt, row.original.closedAt)}
        </span>
        <span className="text-label text-muted-foreground">
          {formatDuration(row.original.openedAt, row.original.closedAt)}
        </span>
      </div>
    ),
  }),
  column.accessor("quantity", {
    enableSorting: false,
    header: () => <div className="text-right">Wielkość</div>,
    cell: ({ row }) => (
      <div className="text-right">
        {formatQuantity(
          row.original.quantity,
          getBaseAsset(row.original.instrument)
        )}
      </div>
    ),
  }),
  column.display({
    id: "prices",
    header: () => <div className="text-right">Śr. cena wejścia → wyjścia</div>,
    cell: ({ row }) => {
      const { entryPrice, exitPrice } = row.original
      const decimals = Math.max(
        countDecimals(entryPrice),
        countDecimals(exitPrice)
      )
      return (
        <div className="text-right">
          {formatPrice(entryPrice, decimals)} →{" "}
          {formatPrice(exitPrice, decimals)}
        </div>
      )
    },
  }),
  column.accessor("netPnl", {
    sortDescFirst: true,
    header: ({ column, table }) => {
      const rColumn = table.getColumn("rMultiple")
      return (
        <div className="flex justify-end gap-2">
          <DataTableSortButton column={column}>Wynik netto</DataTableSortButton>
          {rColumn && (
            <DataTableSortButton column={rColumn}>R</DataTableSortButton>
          )}
        </div>
      )
    },
    cell: ({ row }) => {
      const { netPnl, rMultiple } = row.original
      return (
        <div
          className={cn(
            "grid text-right",
            netPnl > 0 && "text-profit",
            netPnl < 0 && "text-loss"
          )}
        >
          <span className="text-body-strong">{formatPnl(netPnl)}</span>
          <span className="text-caption">{formatR(rMultiple)}</span>
        </div>
      )
    },
  }),
  column.accessor("rMultiple", {
    sortDescFirst: true,
    header: "R",
  }),
  column.accessor("note", {
    enableSorting: false,
    header: "Dziennik",
    cell: ({ row }) => (
      <div className="max-w-56 truncate">
        {row.original.note ?? (
          <span className="flex items-center gap-1 text-body-strong text-warning">
            <PlusIcon className="size-4" /> Dodaj notatkę
          </span>
        )}
      </div>
    ),
  }),
])

export const TRADE_HIDDEN_COLUMNS = { rMultiple: false }
