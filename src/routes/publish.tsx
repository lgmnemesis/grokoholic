import { createFileRoute, Link } from "@tanstack/react-router";
import { PageWrap, Shell } from "@/components/shelf/shell";

export const Route = createFileRoute("/publish")({ component: PublishPage });

function PublishPage() {
  return (
    <Shell>
      <PageWrap>
        <h1 className="display-heading text-display">Put a happ on the shelf</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          <Link
            to="/bot"
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            Get Grokoholic
          </Link>
          . Join seed shelf. Give that bot the public .happ URL. It lists it in the
          room. The bot calls put_happ. This page does not.
        </p>
      </PageWrap>
    </Shell>
  );
}
