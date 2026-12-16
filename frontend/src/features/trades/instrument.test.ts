import { describe, expect, test } from "vitest"
import { formatInstrumentType, getBaseAsset } from "./instrument"

const TIMES = "×" // multiplication sign, not the letter "x"

describe("getBaseAsset", () => {
  test.each([
    { instrument: "BTC-USDT-SWAP", expected: "BTC" },
    { instrument: "ETH-USDT", expected: "ETH" },
    { instrument: "PEPE-USDC-SWAP", expected: "PEPE" },
  ])("returns $expected for $instrument", ({ instrument, expected }) => {
    expect(getBaseAsset(instrument)).toBe(expected)
  })

  test("returns the whole name when there is no dash", () => {
    expect(getBaseAsset("BTC")).toBe("BTC")
  })
})

describe("formatInstrumentType", () => {
  test("adds leverage to a perpetual", () => {
    expect(formatInstrumentType("Perpetual", 10)).toBe(`Perpetual, 10${TIMES}`)
  })

  test("shows leverage of 1", () => {
    expect(formatInstrumentType("Perpetual", 1)).toBe(`Perpetual, 1${TIMES}`)
  })

  test("shows only the type without leverage", () => {
    expect(formatInstrumentType("Spot", null)).toBe("Spot")
  })

  test("treats leverage of 0 as no leverage", () => {
    expect(formatInstrumentType("Perpetual", 0)).toBe("Perpetual")
  })
})
