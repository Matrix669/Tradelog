import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStrategiesQuery } from "@/features/strategies/queries"
import { useTradeFilters } from "@/features/trades/use-trade-filters"

const ALL_STRATEGIES = "all"

export function TradesStrategyFilter() {
  const { filters, setFilters } = useTradeFilters()
  const { data: strategies = [] } = useStrategiesQuery()

  const items = [
    { value: ALL_STRATEGIES, label: "Wszystkie strategie" },
    ...strategies.map((strategy) => ({
      value: String(strategy.id),
      label: strategy.name,
    })),
  ]

  function handleValueChange(value: string | null) {
    setFilters({
      strategy:
        value === null || value === ALL_STRATEGIES ? undefined : Number(value),
    })
  }

  return (
    <Select
      items={items}
      value={filters.strategy?.toString() ?? ALL_STRATEGIES}
      onValueChange={handleValueChange}
    >
      <SelectTrigger
        aria-label="Strategia"
        className="rounded-field border-border-strong bg-card data-[size=default]:h-10"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="end"
        className="w-auto max-w-72 min-w-(--anchor-width) rounded-field p-1.5 shadow-float"
      >
        {items.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            className="min-h-9 cursor-pointer rounded-field py-2 pr-9 pl-3"
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
