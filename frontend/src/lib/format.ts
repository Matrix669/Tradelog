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

export function formatDuration(start: Date, end: Date): string {
  const diffMs = end.getTime() - start.getTime()
  const totalMinutes = Math.floor(diffMs / 60_000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60

  if (days > 0) return `${days}\u00A0d ${hours}\u00A0h`
  if (hours === 0) return `${minutes}\u00A0min`
  if (minutes === 0) return `${hours}\u00A0h`
  return `${hours}\u00A0h ${minutes}\u00A0min`
}

const quantityFormatter = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 8,
  useGrouping: "always",
})

export function formatQuantity(value: number, asset: string): string {
  const formattedValue = quantityFormatter.format(value)
  return `${formattedValue}\u00A0${asset}`
}

const rFormatter = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
  useGrouping: "always",
})

export function formatR(value: number | null): string {
  if (value === null) return "—"
  const formattedValue = rFormatter.format(value)
  const withMinus = formattedValue.replace("-", "\u2212")
  return `${withMinus}\u00A0R`
}

const relativeTimeFormatter = new Intl.RelativeTimeFormat("pl-PL", {
  numeric: "auto",
})

export function formatRelativeTime(date: Date, now = new Date()): string {
  const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60_000)

  if (diffMinutes < 1) return "przed chwilą"
  if (diffMinutes < 60)
    return relativeTimeFormatter.format(-diffMinutes, "minute")

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return relativeTimeFormatter.format(-diffHours, "hour")

  const diffDays = Math.floor(diffHours / 24)
  return relativeTimeFormatter.format(-diffDays, "day")
}

type PluralForms = {
  one: string // 1 transakcja
  few: string // 2–4, 22–24… transakcje
  many: string // 0, 5–21, 25… transakcji
}

const pluralRules = new Intl.PluralRules("pl-PL")

export function formatCount(count: number, forms: PluralForms): string {
  const category = pluralRules.select(count)
  const form =
    category === "one" ? forms.one : category === "few" ? forms.few : forms.many
  return `${count}\u00A0${form}`
}
