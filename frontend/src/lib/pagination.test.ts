import { describe, expect, test } from "vitest"
import { getPageItems } from "./pagination"

describe("getPageItems", () => {
  test("returns an empty list when there are no pages", () => {
    expect(getPageItems(1, 0)).toEqual([])
  })

  test.each([1, 4, 7])(
    "shows every page without ellipses when there are 7 pages (page %i)",
    (page) => {
      expect(getPageItems(page, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
    }
  )

  test("adds an ellipsis from 8 pages on", () => {
    expect(getPageItems(1, 8)).toEqual([1, 2, 3, 4, 5, "end-ellipsis", 8])
  })

  test.each([
    { page: 1, expected: [1, 2, 3, 4, 5, "end-ellipsis", 12] },
    { page: 4, expected: [1, 2, 3, 4, 5, "end-ellipsis", 12] },
    { page: 5, expected: [1, "start-ellipsis", 4, 5, 6, "end-ellipsis", 12] },
    { page: 6, expected: [1, "start-ellipsis", 5, 6, 7, "end-ellipsis", 12] },
    { page: 8, expected: [1, "start-ellipsis", 7, 8, 9, "end-ellipsis", 12] },
    { page: 9, expected: [1, "start-ellipsis", 8, 9, 10, 11, 12] },
    { page: 12, expected: [1, "start-ellipsis", 8, 9, 10, 11, 12] },
  ])("places ellipses correctly on page $page of 12", ({ page, expected }) => {
    expect(getPageItems(page, 12)).toEqual(expected)
  })

  test.each([1, 5, 6, 7, 20, 50])(
    "always returns 7 items when there are more than 7 pages (page %i of 50)",
    (page) => {
      expect(getPageItems(page, 50)).toHaveLength(7)
    }
  )
})
