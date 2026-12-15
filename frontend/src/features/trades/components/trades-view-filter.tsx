import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  VIEW_LABELS,
  tradeFiltersSchema,
  type TradeFilters,
} from "@/features/trades/filters"
import type { FilterControlSize } from "@/features/trades/components/filter-control-size"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { cn } from "@/lib/utils"

const VIEWS = Object.keys(VIEW_LABELS) as TradeFilters["view"][]

const LIST_SIZES: Record<FilterControlSize, string> = {
  default: "group-data-horizontal/tabs:h-10",
  touch: "w-full group-data-horizontal/tabs:h-11",
}

const TRIGGER_SIZES: Record<FilterControlSize, string> = {
  default: "h-8 flex-none px-3",
  touch: "h-9 flex-1 px-2",
}

type TradesViewFilterProps = {
  size?: FilterControlSize
}

export function TradesViewFilter({ size = "default" }: TradesViewFilterProps) {
  const { filters, setFilters } = useTradeFilters()

  function handleValueChange(value: unknown) {
    setFilters({ view: tradeFiltersSchema.shape.view.parse(value) })
  }

  return (
    <Tabs value={filters.view} onValueChange={handleValueChange}>
      <TabsList
        aria-label="Kierunek i notatki"
        className={cn("relative rounded-field bg-muted p-1", LIST_SIZES[size])}
      >
        <TabsIndicator className="rounded-field bg-card motion-safe:transition-[translate,width] motion-safe:duration-200 motion-safe:ease-out" />
        {VIEWS.map((view) => (
          <TabsTrigger
            key={view}
            value={view}
            className={cn(
              "rounded-field text-label text-muted-foreground data-active:bg-transparent data-active:text-foreground dark:data-active:border-transparent dark:data-active:bg-transparent",
              TRIGGER_SIZES[size]
            )}
          >
            {VIEW_LABELS[view]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
