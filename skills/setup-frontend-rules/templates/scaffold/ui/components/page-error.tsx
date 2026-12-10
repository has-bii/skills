// frontend-rules: page-error v1
<!-- if iconLib=lucide-react -->
import { ChevronDownIcon, TriangleAlertIcon, WifiOffIcon } from "lucide-react"
<!-- end -->
<!-- if iconLib=@tabler/icons-react -->
import { IconAlertTriangle as TriangleAlertIcon, IconChevronDown as ChevronDownIcon, IconWifiOff as WifiOffIcon } from "@tabler/icons-react"
<!-- end -->
import type { ErrorComponentProps } from "@tanstack/react-router"
import { Link, useRouter } from "@tanstack/react-router"
import { useState } from "react"
import { Button } from "{{ui}}/components/ui/button"
import { Spinner } from "{{ui}}/components/ui/spinner"
import { isApiError, toErrorView } from "{{shared}}/lib/api-error"

type PageErrorView = {
  offline: boolean
  title: string
  message: string
  canRetry: boolean
}

function classify(error: unknown): PageErrorView {
  const view = toErrorView(error)
  if (!isApiError(error)) return { ...view, offline: false, canRetry: false }
  if (error.status === 0) {
    return {
      offline: true,
      title: "Can't reach the server",
      message: "Check your connection and try again.",
      canRetry: true,
    }
  }
  if (error.status === 403) {
    return {
      offline: false,
      title: "You don't have access",
      message: "Ask an admin for access.",
      canRetry: false,
    }
  }
  return { ...view, offline: false, canRetry: error.status >= 500 }
}

export function PageError({ error }: ErrorComponentProps) {
  const router = useRouter()
  const [retrying, setRetrying] = useState(false)
  const { offline, title, message, canRetry } = classify(error)

  const handleRetry = async () => {
    setRetrying(true)
    try {
      await router.invalidate()
    } finally {
      setRetrying(false)
    }
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <div className="bg-card text-muted-foreground flex size-10 items-center justify-center rounded-md border">
          {offline ? <WifiOffIcon className="size-4" /> : <TriangleAlertIcon className="size-4" />}
        </div>
        <div role="alert" className="flex w-full flex-col items-center gap-1.5 text-center">
          <h1 className="text-lg text-balance">{title}</h1>
          <p className="text-muted-foreground text-pretty">{message}</p>
        </div>
        <div className="flex gap-2">
          {canRetry && (
            <Button disabled={retrying} onClick={handleRetry}>
              {retrying && <Spinner />}
              Retry
            </Button>
          )}
<!-- if polymorphism=render -->
          <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
            Go home
          </Button>
<!-- end -->
<!-- if polymorphism=asChild -->
          <Button variant="outline" asChild>
            <Link to="/">Go home</Link>
          </Button>
<!-- end -->
        </div>
        {import.meta.env.DEV && <ErrorDetails error={error} />}
      </div>
    </div>
  )
}

type ErrorDetailsProps = {
  error: unknown
}

function ErrorDetails({ error }: ErrorDetailsProps) {
  const summary = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  const stack = error instanceof Error ? error.stack?.split("\n").slice(1).join("\n") : undefined

  return (
    <details className="group w-full">
      <summary className="text-muted-foreground hover:text-foreground mx-auto flex w-fit cursor-pointer list-none items-center gap-1 rounded-sm p-1 text-xs">
        Error details
        <ChevronDownIcon className="size-3 -rotate-90 group-open:rotate-0" />
      </summary>
      <div className="bg-popover mt-2 flex max-h-80 w-full flex-col gap-2 overflow-auto rounded-md border p-3 font-mono text-xs">
        <p className="wrap-anywhere">{summary}</p>
        {stack && <pre className="text-muted-foreground whitespace-pre">{stack}</pre>}
      </div>
    </details>
  )
}
