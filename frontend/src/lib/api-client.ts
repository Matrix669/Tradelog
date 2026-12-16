import type { z } from "zod"
import { buildQueryString, type QueryParams } from "@/lib/query-string"

const API_URL = import.meta.env.VITE_API_URL

if (!API_URL) throw new Error("API URL is missing")

const API_BASE = `${API_URL}/api`

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

type ApiOptions = {
  signal?: AbortSignal
  params?: QueryParams
}

export async function apiGet<S extends z.ZodType>(
  path: string,
  schema: S,
  options: ApiOptions = {}
): Promise<z.infer<S>> {
  if (!path.startsWith("/")) {
    throw new Error(`Path must start with "/": ${path}`)
  }
  const res = await fetch(
    `${API_BASE}${path}${buildQueryString(options.params)}`,
    {
      signal: options.signal,
      headers: {
        Accept: "application/json",
      },
    }
  )
  if (!res.ok)
    throw new ApiError(res.status, `GET ${path} failed: ${res.status}`)
  const json: unknown = await res.json()

  return schema.parse(json)
}
