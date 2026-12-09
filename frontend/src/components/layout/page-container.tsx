import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// Kolumna treści: max 1200 px, wyśrodkowana, z bocznym paddingiem.
// Używana i w górnym pasku, i w treści widoku, żeby ich krawędzie się pokrywały.
export function PageContainer({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-300 px-6", className)}
      {...props}
    />
  )
}
