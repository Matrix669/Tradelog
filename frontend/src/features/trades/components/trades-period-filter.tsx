import { CalendarDays } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PERIOD_LABELS, tradeFiltersSchema } from "@/features/trades/filters"
import type { FilterControlSize } from "@/features/trades/components/filter-control-size"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { cn } from "@/lib/utils"

const PERIODS = ["7d", "30d", "90d", "all"] as const
const items = PERIODS.map((period) => ({
  value: period,
  label: PERIOD_LABELS[period],
}))

const TRIGGER_SIZES: Record<FilterControlSize, string> = {
  default: "data-[size=default]:h-10",
  touch: "w-full data-[size=default]:h-11",
}

type TradesPeriodFilterProps = {
  size?: FilterControlSize
}

export function TradesPeriodFilter({
  size = "default",
}: TradesPeriodFilterProps) {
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
        className={cn(
          "rounded-field border-border-strong bg-card",
          TRIGGER_SIZES[size]
        )}
      >
        <CalendarDays aria-hidden="true" className="text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="end"
        className="rounded-field p-1.5 shadow-float"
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
