import type { ReactNode } from "react"
import { Funnel, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { TradesPeriodFilter } from "@/features/trades/components/trades-period-filter"
import { TradesStrategyFilter } from "@/features/trades/components/trades-strategy-filter"
import { TradesViewFilter } from "@/features/trades/components/trades-view-filter"
import {
  countActiveFilters,
  TRADE_FILTER_DEFAULTS,
} from "@/features/trades/filters"
import { useTradesQuery } from "@/features/trades/queries"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { formatCount } from "@/lib/format"

const TRADE_FORMS = {
  one: "transakcję",
  few: "transakcje",
  many: "transakcji",
}

type FilterFieldProps = {
  label: string
  children: ReactNode
}

function FilterField({ label, children }: FilterFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-label text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

export function TradesFiltersSheet() {
  const { filters, params, setFilters } = useTradeFilters()
  const { data, isPlaceholderData } = useTradesQuery(params)
  const activeCount = countActiveFilters(filters)

  function resetFilters() {
    setFilters({
      view: TRADE_FILTER_DEFAULTS.view,
      strategy: undefined,
      period: TRADE_FILTER_DEFAULTS.period,
    })
  }

  const showLabel =
    data && !isPlaceholderData
      ? `Pokaż ${formatCount(data.totalCount, TRADE_FORMS)}`
      : "Pokaż transakcje"

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            className="border-border-strong bg-card"
            aria-label={
              activeCount > 0 ? `Filtry, aktywne: ${activeCount}` : "Filtry"
            }
          />
        }
      >
        <Funnel aria-hidden="true" />
        Filtry
        {activeCount > 0 && (
          <Badge
            aria-hidden="true"
            className="rounded-field bg-brand-soft text-brand tabular-nums"
          >
            {activeCount}
          </Badge>
        )}
      </SheetTrigger>

      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] rounded-t-dialog pb-[env(safe-area-inset-bottom)]"
      >
        <SheetHeader className="flex-row items-center justify-between px-4 pt-4 pb-2">
          <SheetTitle className="text-card-title">Filtry</SheetTitle>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Zamknij filtry"
              />
            }
          >
            <X />
          </SheetClose>
        </SheetHeader>

        <div className="flex flex-col gap-5 overflow-y-auto px-4 py-2">
          <FilterField label="Pokaż">
            <TradesViewFilter size="touch" />
          </FilterField>
          <FilterField label="Strategia">
            <TradesStrategyFilter size="touch" />
          </FilterField>
          <FilterField label="Okres">
            <TradesPeriodFilter size="touch" />
          </FilterField>
        </div>

        <SheetFooter className="flex-row gap-3 p-4">
          <Button
            variant="ghost"
            className="h-11"
            disabled={activeCount === 0}
            onClick={resetFilters}
          >
            Wyczyść
          </Button>
          <SheetClose render={<Button className="h-11 flex-1" />}>
            {showLabel}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
