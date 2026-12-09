import { cn } from "@/lib/utils"

const BAR_CLASS =
  "fill-on-brand origin-bottom transform-fill motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 26"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-6.5 shrink-0", className)}
    >
      <rect
        width="26"
        height="26"
        rx="8"
        className="fill-brand group-hover/logo:fill-brand-hover motion-safe:transition-colors motion-safe:duration-300"
      />
      <rect
        x="7"
        y="9"
        width="2.5"
        height="10"
        rx="1.25"
        className={cn(BAR_CLASS, "motion-safe:group-hover/logo:scale-y-70")}
      />
      <rect
        x="12"
        y="6"
        width="2.5"
        height="14"
        rx="1.25"
        className={cn(
          BAR_CLASS,
          "delay-75 motion-safe:group-hover/logo:scale-y-75"
        )}
      />
      <rect
        x="17"
        y="11"
        width="2.5"
        height="7"
        rx="1.25"
        className={cn(
          BAR_CLASS,
          "delay-150 motion-safe:group-hover/logo:scale-y-180"
        )}
      />
    </svg>
  )
}
