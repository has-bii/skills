// frontend-rules: auth v1
import type { QueryClient } from "@tanstack/react-query"
import { onUnauthorized } from "{{shared}}/lib/api-client"

/** Where a 401 sends the user. A default: change it to your sign-in route. */
export const SIGN_IN_PATH = "/sign-in"

type SignInRouter = { navigate: (options: { to: string }) => unknown }

/** Registers the 401 handler: clears the query cache and navigates to sign-in. Call once from the entry file. */
export const registerAuthHandlers = (queryClient: QueryClient, router: SignInRouter) => {
  onUnauthorized(() => {
    queryClient.clear()
    void router.navigate({ to: SIGN_IN_PATH })
  })
}
