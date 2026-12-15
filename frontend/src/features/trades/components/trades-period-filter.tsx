import { CalendarDays } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PERIOD_LABELS, tradeFiltersSchema } from "@/features/trades/filters"
import { useTradeFilters } from "@/features/trades/use-trade-filters"

// Kolejność na liście. `PERIOD_LABELS` daje do niej teksty, a `items` pozwala
// `SelectValue` pokazać etykietę zamiast surowej wartości ("30d").
const PERIODS = ["7d", "30d", "90d", "all"] as const
const items = PERIODS.map((period) => ({
  value: period,
  label: PERIOD_LABELS[period],
}))

export function TradesPeriodFilter() {
  const { filters, setFilters } = useTradeFilters()

  return (
    <Select
      items={items}
      value={filters.period}
      onValueChange={(value) =>
        setFilters({ period: tradeFiltersSchema.shape.period.parse(value) })
      }
    >
      <SelectTrigger
        aria-label="Okres"
        className="rounded-field border-border-strong bg-card data-[size=default]:h-10"
      >
        <CalendarDays aria-hidden="true" className="text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="end"
        className="rounded-field shadow-float"
      >
        {items.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            className="rounded-field"
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
