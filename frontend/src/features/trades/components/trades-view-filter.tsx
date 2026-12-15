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
import { useTradeFilters } from "@/features/trades/use-trade-filters"

const VIEWS = Object.keys(VIEW_LABELS) as TradeFilters["view"][]

export function TradesViewFilter() {
  const { filters, setFilters } = useTradeFilters()

  function handleValueChange(value: unknown) {
    setFilters({ view: tradeFiltersSchema.shape.view.parse(value) })
  }

  return (
    <Tabs value={filters.view} onValueChange={handleValueChange}>
      <TabsList
        aria-label="Kierunek i notatki"
        className="relative rounded-field bg-muted p-1 group-data-horizontal/tabs:h-10"
      >
        <TabsIndicator className="rounded-field bg-card motion-safe:transition-[translate,width] motion-safe:duration-200 motion-safe:ease-out" />
        {VIEWS.map((view) => (
          <TabsTrigger
            key={view}
            value={view}
            className="h-8 flex-none rounded-field px-3 text-label text-muted-foreground data-active:bg-transparent data-active:text-foreground dark:data-active:border-transparent dark:data-active:bg-transparent"
          >
            {VIEW_LABELS[view]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
