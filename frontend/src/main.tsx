import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { RouterProvider } from "react-router/dom"
import { LucideProvider } from "lucide-react"
import { router } from "@/router"

import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

import "./index.css"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000 },
  },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <LucideProvider strokeWidth={1.5}>
          <RouterProvider router={router} />
        </LucideProvider>
        <ReactQueryDevtools />
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>
)
