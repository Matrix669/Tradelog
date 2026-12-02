import type { Trade } from "@/features/trades/schema"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type DirectionBadgeProps = {
  direction: Trade["direction"]
}

const DIRECTION_STYLES: Record<Trade["direction"], string> = {
  Long: "bg-profit-soft text-profit",
  Short: "bg-loss-soft text-loss",
}

export function DirectionBadge({ direction }: DirectionBadgeProps) {
  {
    return (
      <Badge className={cn(DIRECTION_STYLES[direction], "rounded-field")}>
        {direction}
      </Badge>
    )
  }
}
