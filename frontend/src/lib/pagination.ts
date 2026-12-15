export type PageItem = number | "start-ellipsis" | "end-ellipsis"

const MAX_ITEMS = 7

export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= MAX_ITEMS) return range(1, pageCount)
  
  if (page <= 4) return [...range(1, 5), "end-ellipsis", pageCount]
  
  if (page >= pageCount - 3)
    return [1, "start-ellipsis", ...range(pageCount - 4, pageCount)]
  
  return [
    1,
    "start-ellipsis",
    page - 1,
    page,
    page + 1,
    "end-ellipsis",
    pageCount,
  ]
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
