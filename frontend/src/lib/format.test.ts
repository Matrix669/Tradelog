import { describe, expect, test } from "vitest"
import {
  countDecimals,
  formatCount,
  formatDateRange,
  formatDuration,
  formatPnl,
  formatPrice,
  formatQuantity,
  formatR,
  formatRelativeTime,
} from "./format"

// Invisible characters the formatters rely on. Named, so expectations stay readable.
const NBSP = " " // no-break space: thousands separator and before units
const MINUS = "−" // typographic minus, not the "-" hyphen

describe("formatPnl", () => {
  test.each([
    { value: 79.59, expected: `+79,59${NBSP}USDT` },
    { value: -63.27, expected: `${MINUS}63,27${NBSP}USDT` },
    { value: 1234.5, expected: `+1${NBSP}234,50${NBSP}USDT` },
    {
      value: -1234567.891,
      expected: `${MINUS}1${NBSP}234${NBSP}567,89${NBSP}USDT`,
    },
  ])("formats $value", ({ value, expected }) => {
    expect(formatPnl(value)).toBe(expected)
  })

  test("shows zero without a sign", () => {
    expect(formatPnl(0)).toBe(`0,00${NBSP}USDT`)
  })

  test("shows a value that rounds to zero without a sign", () => {
    expect(formatPnl(-0.004)).toBe(`0,00${NBSP}USDT`)
  })

  test("uses the given currency", () => {
    expect(formatPnl(10, "USDC")).toBe(`+10,00${NBSP}USDC`)
  })
})

describe("formatR", () => {
  test.each([
    { value: 1.8, expected: `+1,8${NBSP}R` },
    { value: -1, expected: `${MINUS}1,0${NBSP}R` },
    { value: 2.75, expected: `+2,8${NBSP}R` },
    { value: 0, expected: `0,0${NBSP}R` },
  ])("formats $value", ({ value, expected }) => {
    expect(formatR(value)).toBe(expected)
  })

  test("shows a dash when there is no R", () => {
    expect(formatR(null)).toBe("—")
  })
})

describe("countDecimals", () => {
  test.each([
    { value: 65000, expected: 0 },
    { value: 0.1, expected: 1 },
    { value: 3412.55, expected: 2 },
    { value: 1.2345, expected: 4 },
  ])("counts $expected decimals in $value", ({ value, expected }) => {
    expect(countDecimals(value)).toBe(expected)
  })
})

describe("formatPrice", () => {
  test("pads to the given number of decimals", () => {
    expect(formatPrice(65000.5, 2)).toBe(`65${NBSP}000,50`)
  })

  test("groups thousands even in four-digit numbers", () => {
    expect(formatPrice(1234, 0)).toBe(`1${NBSP}234`)
  })

  test("keeps small prices precise", () => {
    expect(formatPrice(0.1234, 4)).toBe("0,1234")
  })
})

describe("formatQuantity", () => {
  test.each([
    { value: 0.15, asset: "BTC", expected: `0,15${NBSP}BTC` },
    { value: 2.5, asset: "ETH", expected: `2,5${NBSP}ETH` },
    { value: 1500, asset: "SOL", expected: `1${NBSP}500${NBSP}SOL` },
    { value: 0.00012345, asset: "BTC", expected: `0,00012345${NBSP}BTC` },
  ])("formats $value $asset", ({ value, asset, expected }) => {
    expect(formatQuantity(value, asset)).toBe(expected)
  })
})

describe("formatDateRange", () => {
  // new Date(year, monthIndex, ...) is local time; tests run in Europe/Warsaw (vite.config.ts).
  test("shows only the end time when both dates are on the same day", () => {
    const start = new Date(2026, 9, 21, 9, 14)
    const end = new Date(2026, 9, 21, 12, 26)

    expect(formatDateRange(start, end)).toBe("21 paź, 09:14 → 12:26")
  })

  test("shows the end day when the trade ends on another day", () => {
    const start = new Date(2026, 9, 21, 22, 5)
    const end = new Date(2026, 9, 22, 1, 40)

    expect(formatDateRange(start, end)).toBe("21 paź, 22:05 → 22 paź, 01:40")
  })

  test("compares days in local time, not UTC", () => {
    // Same UTC day (21 Oct), but in Warsaw the end is already past midnight.
    const start = new Date("2026-10-21T21:30:00Z") // 23:30 in Warsaw
    const end = new Date("2026-10-21T22:30:00Z") // 00:30 on 22 Oct in Warsaw

    expect(formatDateRange(start, end)).toBe("21 paź, 23:30 → 22 paź, 00:30")
  })
})

describe("formatDuration", () => {
  const start = new Date(2026, 9, 21, 9, 0)
  const after = (minutes: number) =>
    new Date(start.getTime() + minutes * 60_000)

  test.each([
    { minutes: 0, expected: `0${NBSP}min` },
    { minutes: 45, expected: `45${NBSP}min` },
    { minutes: 180, expected: `3${NBSP}h` },
    { minutes: 192, expected: `3${NBSP}h 12${NBSP}min` },
    { minutes: 1440, expected: `1${NBSP}d 0${NBSP}h` },
    { minutes: 1560, expected: `1${NBSP}d 2${NBSP}h` },
  ])("formats $minutes minutes as $expected", ({ minutes, expected }) => {
    expect(formatDuration(start, after(minutes))).toBe(expected)
  })
})

describe("formatRelativeTime", () => {
  const now = new Date(2026, 11, 16, 12, 0)
  const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000)

  test.each([
    { minutes: 0, expected: "przed chwilą" },
    { minutes: 0.5, expected: "przed chwilą" },
    { minutes: 1, expected: "1 minutę temu" },
    { minutes: 5, expected: "5 minut temu" },
    { minutes: 59, expected: "59 minut temu" },
    { minutes: 60, expected: "1 godzinę temu" },
    { minutes: 120, expected: "2 godziny temu" },
    { minutes: 24 * 60, expected: "wczoraj" },
    { minutes: 3 * 24 * 60, expected: "3 dni temu" },
  ])("formats $minutes minutes ago as $expected", ({ minutes, expected }) => {
    expect(formatRelativeTime(ago(minutes), now)).toBe(expected)
  })
})

describe("formatCount", () => {
  const forms = { one: "transakcję", few: "transakcje", many: "transakcji" }

  test.each([
    { count: 1, expected: "transakcję" },
    { count: 2, expected: "transakcje" },
    { count: 4, expected: "transakcje" },
    { count: 22, expected: "transakcje" },
    { count: 0, expected: "transakcji" },
    { count: 5, expected: "transakcji" },
    { count: 12, expected: "transakcji" },
    { count: 21, expected: "transakcji" },
    { count: 25, expected: "transakcji" },
  ])("uses the right form for $count", ({ count, expected }) => {
    expect(formatCount(count, forms)).toBe(`${count}${NBSP}${expected}`)
  })
})
