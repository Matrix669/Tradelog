import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import {
  countActiveFilters,
  isUnfiltered,
  PAGE_SIZE,
  TRADE_FILTER_DEFAULTS,
  type TradeFilters,
  tradeFiltersSchema,
  toTradeListParams,
} from "./filters"

// Same path as useTradeFilters: URL search string → plain object → schema.
function parseSearch(search: string): TradeFilters {
  return tradeFiltersSchema.parse(
    Object.fromEntries(new URLSearchParams(search))
  )
}

const DEFAULT_FILTERS: TradeFilters = {
  ...TRADE_FILTER_DEFAULTS,
  q: undefined,
  strategy: undefined,
}

describe("tradeFiltersSchema", () => {
  test("returns defaults for an empty URL", () => {
    expect(parseSearch("")).toEqual(DEFAULT_FILTERS)
  })

  test("parses a URL with every filter set", () => {
    expect(
      parseSearch(
        "?q=btc&view=long&strategy=3&period=7d&page=2&sort=netPnl&dir=asc"
      )
    ).toEqual({
      q: "btc",
      view: "long",
      strategy: 3,
      period: "7d",
      page: 2,
      sort: "netPnl",
      dir: "asc",
    })
  })

  test("trims the search text", () => {
    expect(parseSearch("?q=%20%20btc%20").q).toBe("btc")
  })

  test.each([
    { search: "?q=%20%20%20", field: "q" },
    { search: "?view=xyz", field: "view" },
    { search: "?strategy=abc", field: "strategy" },
    { search: "?strategy=0", field: "strategy" },
    { search: "?strategy=-1", field: "strategy" },
    { search: "?strategy=1.5", field: "strategy" },
    { search: "?period=1y", field: "period" },
    { search: "?page=abc", field: "page" },
    { search: "?page=0", field: "page" },
    { search: "?page=-3", field: "page" },
    { search: "?page=1.5", field: "page" },
    { search: "?sort=fee", field: "sort" },
    { search: "?dir=up", field: "dir" },
  ] as const)(
    "falls back to the default $field for $search",
    ({ search, field }) => {
      expect(parseSearch(search)[field]).toEqual(DEFAULT_FILTERS[field])
    }
  )

  test("keeps valid filters when another one is broken", () => {
    expect(parseSearch("?view=xyz&period=7d&page=3")).toEqual({
      ...DEFAULT_FILTERS,
      period: "7d",
      page: 3,
    })
  })

  test("ignores unknown params", () => {
    expect(parseSearch("?foo=bar&utm_source=x")).toEqual(DEFAULT_FILTERS)
  })
})

describe("countActiveFilters", () => {
  test("returns 0 for default filters", () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0)
  })

  test.each([
    { patch: { view: "long" }, expected: 1 },
    { patch: { strategy: 2 }, expected: 1 },
    { patch: { period: "all" }, expected: 1 },
    { patch: { view: "no-note", strategy: 2, period: "7d" }, expected: 3 },
  ] as const)("counts $expected for $patch", ({ patch, expected }) => {
    expect(countActiveFilters({ ...DEFAULT_FILTERS, ...patch })).toBe(expected)
  })

  test("does not count search, page or sorting", () => {
    expect(
      countActiveFilters({
        ...DEFAULT_FILTERS,
        q: "btc",
        page: 4,
        sort: "netPnl",
        dir: "asc",
      })
    ).toBe(0)
  })
})

describe("isUnfiltered", () => {
  const ALL_TIME: TradeFilters = { ...DEFAULT_FILTERS, period: "all" }

  test("is true for the whole period with no other filters", () => {
    expect(isUnfiltered(ALL_TIME)).toBe(true)
  })

  test("is false for default filters, because the default period is 30 days", () => {
    expect(isUnfiltered(DEFAULT_FILTERS)).toBe(false)
  })

  test.each([
    { patch: { q: "btc" } },
    { patch: { view: "short" } },
    { patch: { strategy: 1 } },
    { patch: { period: "90d" } },
  ] as const)("is false with $patch", ({ patch }) => {
    expect(isUnfiltered({ ...ALL_TIME, ...patch })).toBe(false)
  })

  test("ignores page and sorting", () => {
    expect(
      isUnfiltered({ ...ALL_TIME, page: 3, sort: "rMultiple", dir: "asc" })
    ).toBe(true)
  })
})

describe("toTradeListParams", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("maps default filters to API params", () => {
    vi.setSystemTime(new Date(2026, 11, 16, 15, 30))

    expect(toTradeListParams(DEFAULT_FILTERS)).toEqual({
      search: undefined,
      direction: undefined,
      withoutNote: undefined,
      strategyId: undefined,
      from: new Date(2026, 10, 16), // local midnight 30 days ago
      page: 1,
      pageSize: PAGE_SIZE,
      sortBy: "closedAt",
      sortDirection: "desc",
    })
  })

  test("passes search, strategy, page and sorting through", () => {
    const params = toTradeListParams({
      ...DEFAULT_FILTERS,
      q: "eth",
      strategy: 4,
      page: 3,
      sort: "rMultiple",
      dir: "asc",
    })

    expect(params).toMatchObject({
      search: "eth",
      strategyId: 4,
      page: 3,
      sortBy: "rMultiple",
      sortDirection: "asc",
    })
  })

  test.each([
    { view: "all", direction: undefined, withoutNote: undefined },
    { view: "long", direction: "Long", withoutNote: undefined },
    { view: "short", direction: "Short", withoutNote: undefined },
    { view: "no-note", direction: undefined, withoutNote: true },
  ] as const)(
    "maps view $view to direction and withoutNote",
    ({ view, direction, withoutNote }) => {
      const params = toTradeListParams({ ...DEFAULT_FILTERS, view })

      expect(params.direction).toBe(direction)
      expect(params.withoutNote).toBe(withoutNote)
    }
  )

  test.each([
    { period: "7d", from: new Date(2026, 11, 9) },
    { period: "30d", from: new Date(2026, 10, 16) },
    { period: "90d", from: new Date(2026, 8, 17) },
    { period: "all", from: undefined },
  ] as const)("starts period $period at local midnight", ({ period, from }) => {
    vi.setSystemTime(new Date(2026, 11, 16, 15, 30))

    expect(toTradeListParams({ ...DEFAULT_FILTERS, period }).from).toEqual(from)
  })

  test("sends local midnight, which is the previous evening in UTC", () => {
    vi.setSystemTime(new Date(2026, 11, 16, 15, 30))

    const { from } = toTradeListParams(DEFAULT_FILTERS)

    expect(from?.toISOString()).toBe("2026-11-15T23:00:00.000Z")
  })

  test("keeps the same from date for the whole day, so the query key is stable", () => {
    vi.setSystemTime(new Date(2026, 11, 16, 0, 1))
    const morning = toTradeListParams(DEFAULT_FILTERS).from

    vi.setSystemTime(new Date(2026, 11, 16, 23, 59))
    const evening = toTradeListParams(DEFAULT_FILTERS).from

    expect(evening).toEqual(morning)
  })

  test("stays at midnight across a daylight saving time change", () => {
    // Clocks went back on 25 Oct 2026, so this week has a 25-hour day.
    vi.setSystemTime(new Date(2026, 9, 28, 12, 0))

    const { from } = toTradeListParams({ ...DEFAULT_FILTERS, period: "7d" })

    expect(from).toEqual(new Date(2026, 9, 21))
    expect(from?.getHours()).toBe(0)
  })
})
