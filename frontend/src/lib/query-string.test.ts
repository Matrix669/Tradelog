import { describe, expect, test } from "vitest"
import { buildQueryString } from "./query-string"

describe("buildQueryString", () => {
  test("returns an empty string when called without params", () => {
    expect(buildQueryString()).toBe("")
  })

  test("returns an empty string for an empty object", () => {
    expect(buildQueryString({})).toBe("")
  })

  test("joins params with & and starts with ?", () => {
    expect(buildQueryString({ search: "btc", page: 2 })).toBe(
      "?search=btc&page=2"
    )
  })

  test("skips undefined and empty string values", () => {
    expect(
      buildQueryString({ search: "", direction: undefined, page: 1 })
    ).toBe("?page=1")
  })

  test("returns an empty string when every value is skipped", () => {
    expect(buildQueryString({ search: "", direction: undefined })).toBe("")
  })

  test("keeps false and 0, which are valid values", () => {
    expect(buildQueryString({ withoutNote: false, strategyId: 0 })).toBe(
      "?withoutNote=false&strategyId=0"
    )
  })

  test("serializes dates as UTC ISO strings", () => {
    const from = new Date("2026-12-01T23:00:00.000Z")

    expect(buildQueryString({ from })).toBe(
      "?from=2026-12-01T23%3A00%3A00.000Z"
    )
  })

  test("encodes special characters", () => {
    expect(buildQueryString({ search: "btc usdt&page=9" })).toBe(
      "?search=btc+usdt%26page%3D9"
    )
  })
})
