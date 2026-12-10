// frontend-rules: server v1
import { HttpResponse, http } from "msw"
import { setupServer } from "msw/node"

/** Matches the api client's `baseURL`. An empty value resolves paths against the jsdom origin. */
export const API_URL = import.meta.env.VITE_API_URL ?? ""

/** The endpoint that returns the signed-in user. Change it to match your backend. */
export const SESSION_PATH = "/auth/me"

/** What the session endpoint returns: the user, or `null` when signed out. Narrow it to your user type. */
export type Session = Record<string, unknown> | null

export const sessionHandler = (session: Session) =>
  http.get(`${API_URL}${SESSION_PATH}`, () =>
    session
      ? HttpResponse.json(session)
      : HttpResponse.json(
          { code: "unauthenticated", title: "Sign in required", message: "Sign in to continue." },
          { status: 401 },
        ),
  )

<!-- if placement=in-app -->
// Pass every Feature's default handlers: setupServer(...usersHandlers, ...authHandlers)
<!-- end -->
<!-- if placement=package-per-feature -->
// Starts with no handlers. Each app's setup-tests.ts adds every Feature's default handlers before each test.
<!-- end -->
export const server = setupServer()
