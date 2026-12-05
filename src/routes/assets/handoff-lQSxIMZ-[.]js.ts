import { createFileRoute } from "@tanstack/react-router";

/** Stale unreferenced chunk from an earlier deploy. Must not 200. */
function gone(): Response {
  return new Response("", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store, must-revalidate",
      "x-robots-tag": "noindex",
    },
  });
}

export const Route = createFileRoute("/assets/handoff-lQSxIMZ-.js")({
  server: {
    handlers: {
      GET: async () => gone(),
      HEAD: async () => gone(),
    },
  },
});
