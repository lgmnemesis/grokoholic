import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/agents/$id")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/",
      search: { view: "agents", open: params.id.toLowerCase() },
    });
  },
});
