// frontend-rules: page-not-found v1
<!-- if iconLib=lucide-react -->
import { FileQuestionIcon } from "lucide-react"
<!-- end -->
<!-- if iconLib=@tabler/icons-react -->
import { IconFileUnknown as FileQuestionIcon } from "@tabler/icons-react"
<!-- end -->
import { Link } from "@tanstack/react-router"
import { Button } from "{{ui}}/components/ui/button"

export function PageNotFound() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <div className="bg-card text-muted-foreground flex size-10 items-center justify-center rounded-md border">
          <FileQuestionIcon className="size-4" />
        </div>
        <div className="flex w-full flex-col items-center gap-1.5 text-center">
          <h1 className="text-lg text-balance">Page not found</h1>
          <p className="text-muted-foreground text-pretty">The page you're looking for doesn't exist or was moved.</p>
        </div>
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
    </div>
  )
}
