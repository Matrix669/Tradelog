import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStrategiesQuery } from "@/features/strategies/queries"
import type { FilterControlSize } from "@/features/trades/components/filter-control-size"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { cn } from "@/lib/utils"

const ALL_STRATEGIES = "all"

const TRIGGER_SIZES: Record<FilterControlSize, string> = {
  default: "data-[size=default]:h-10",
  touch: "w-full data-[size=default]:h-11",
}

type TradesStrategyFilterProps = {
  size?: FilterControlSize
}

export function TradesStrategyFilter({
  size = "default",
}: TradesStrategyFilterProps) {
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
        className={cn(
          "rounded-field border-border-strong bg-card",
          TRIGGER_SIZES[size]
        )}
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
