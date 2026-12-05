import { createFileRoute } from "@tanstack/react-router";
import { CreateBody } from "@/components/shelf/create-panel";
import { PageWrap, Shell } from "@/components/shelf/shell";

export const Route = createFileRoute("/create-happ")({ component: CreateHapp });

function CreateHapp() {
  return (
    <Shell>
      <PageWrap>
        <CreateBody />
      </PageWrap>
    </Shell>
  );
}
