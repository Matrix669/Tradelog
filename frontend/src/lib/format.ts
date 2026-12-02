const pnlFormatter = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
  useGrouping: "always",
})

export function formatPnl(value: number, currency = "USDT"): string {
  const formattedValue = pnlFormatter.format(value)
  const withMinus = formattedValue.replace("-", "\u2212")
  return `${withMinus}\u00A0${currency}`
}

export function countDecimals(value: number): number {
  const stringValue = String(value)
  const parts = stringValue.split(".")
  const fractionPart = parts[1]
  return fractionPart?.length ?? 0
}

export function formatPrice(value: number, decimals: number): string {
  const formatter = new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: "always",
  })
  return formatter.format(value)
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}
const dateTimeFormatter = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})
const timeFormatter = new Intl.DateTimeFormat("pl-PL", {
  hour: "2-digit",
  minute: "2-digit",
})
export function formatDateRange(start: Date, end: Date): string {
  const startText = dateTimeFormatter.format(start)
  const endText = isSameDay(start, end)
    ? timeFormatter.format(end)
    : dateTimeFormatter.format(end)

  return `${startText} → ${endText}`
}
