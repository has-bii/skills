// frontend-rules: test-utils v1
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { AnyRoute } from "@tanstack/react-router"
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactElement, ReactNode } from "react"
import type { Session } from "{{shared}}/testing/server"
import { server, sessionHandler } from "{{shared}}/testing/server"

// The generated route tree, found by glob so this file works before the first route exists.
const routeTreeModules = import.meta.glob<{ routeTree: AnyRoute }>("/src/routeTree.gen.ts", {
  eager: true,
})

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Number.POSITIVE_INFINITY },
      mutations: { retry: false },
    },
  })

type ProvidersProps = {
  queryClient: QueryClient
  children: ReactNode
}

function Providers({ queryClient, children }: ProvidersProps) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

type RenderWithProvidersOptions = {
  queryClient?: QueryClient
}

export function renderWithProviders(ui: ReactElement, options: RenderWithProvidersOptions = {}) {
  const queryClient = options.queryClient ?? createTestQueryClient()
  const user = userEvent.setup()
  const result = render(<Providers queryClient={queryClient}>{ui}</Providers>)
  return { ...result, user, queryClient }
}

type RenderRouteOptions = {
  /** What the session endpoint returns. `null` means signed out. Omit it to keep the default handlers. */
  session?: Session
  queryClient?: QueryClient
}

export async function renderRoute(path: string, options: RenderRouteOptions = {}) {
  const routeTree = Object.values(routeTreeModules)[0]?.routeTree
  if (!routeTree) {
    throw new Error("renderRoute needs src/routeTree.gen.ts from the TanStack Router plugin")
  }
  if (options.session !== undefined) server.use(sessionHandler(options.session))

  const queryClient = options.queryClient ?? createTestQueryClient()
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient },
    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
  })
  const user = userEvent.setup()
  const result = render(
    <Providers queryClient={queryClient}>
      <RouterProvider router={router} />
    </Providers>,
  )
  await router.load()
  return { ...result, user, router, queryClient }
}
