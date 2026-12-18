import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { createMemoryRouter } from "react-router"
import { RouterProvider } from "react-router/dom"

type RenderOptions = {
  url?: string
}

export function renderWithProviders(
  ui: ReactNode,
  { url = "/" }: RenderOptions = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const router = createMemoryRouter([{ path: "*", element: ui }], {
    initialEntries: [url],
  })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )

  return { ...result, router, user: userEvent.setup() }
}
