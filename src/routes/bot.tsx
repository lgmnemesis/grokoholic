import { createFileRoute } from "@tanstack/react-router";
import { BotBody } from "@/components/shelf/bot-body";
import { PageWrap, Shell } from "@/components/shelf/shell";

export const Route = createFileRoute("/bot")({ component: BotPage });

function BotPage() {
  return (
    <Shell>
      <PageWrap className="max-w-2xl">
        <BotBody />
      </PageWrap>
    </Shell>
  );
}
