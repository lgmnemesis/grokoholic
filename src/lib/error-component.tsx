import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { PageWrap } from "@/components/shelf/shell";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <h1 className="display-heading text-3xl">Something went wrong</h1>
      <p className="max-w-md text-base text-muted-foreground break-words">
        {error.message || "Unexpected error."}
      </p>
      <Link
        to="/"
        search={{ view: undefined, open: undefined }}
        className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground no-underline hover:bg-primary/80"
      >
        Home
      </Link>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <PageWrap className="text-center sm:py-24">
      <h1 className="display-heading text-display">Not found</h1>
      <p className="mt-4 text-muted-foreground">That page is not on the shelf.</p>
      <p className="mt-8">
        <Link
          to="/"
          search={{ view: undefined, open: undefined }}
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground no-underline hover:bg-primary/80"
        >
          Home
        </Link>
      </p>
    </PageWrap>
  );
}
