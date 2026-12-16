export type QueryParams = Record<
  string,
  string | number | boolean | Date | undefined
>

export function buildQueryString(params: QueryParams = {}): string {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue

    searchParams.set(
      key,
      value instanceof Date ? value.toISOString() : String(value)
    )
  }

  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ""
}
