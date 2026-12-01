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
