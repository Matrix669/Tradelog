import { useEffect, useState } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useTradeFilters } from "@/features/trades/use-trade-filters"
import { cn } from "@/lib/utils"

const SEARCH_DEBOUNCE_MS = 300

type TradesSearchProps = {
  className?: string
}

export function TradesSearch({ className }: TradesSearchProps) {
  const { filters, setFilters } = useTradeFilters()
  const urlQuery = filters.q ?? ""

  const [draft, setDraft] = useState(urlQuery)
  const [syncedQuery, setSyncedQuery] = useState(urlQuery)

  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery)
    setDraft(urlQuery)
  }

  useEffect(() => {
    const nextQuery = draft.trim()
    if (nextQuery === syncedQuery) return

    const timeout = setTimeout(() => {
      setSyncedQuery(nextQuery)
      setFilters({ q: nextQuery || undefined }, { replace: true })
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timeout)
  }, [draft, syncedQuery, setFilters])

  function handleClear() {
    setDraft("")
    setSyncedQuery("")
    setFilters({ q: undefined }, { replace: true })
  }

  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Szukaj instrumentu"
        aria-label="Szukaj instrumentu"
        className="h-10 rounded-field border-border-strong bg-card pr-9 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {draft && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Wyczyść wyszukiwanie"
          className="absolute top-1/2 right-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-field text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
