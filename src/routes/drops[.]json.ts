import { createFileRoute } from "@tanstack/react-router";
import {
  enqueueDrop,
  listDrops,
  sameOriginPost,
  validateDrop,
} from "@/lib/drops.server";

function dropsGet(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET",
    },
  });
}

function dropsPost(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export const Route = createFileRoute("/drops.json")({
  server: {
    handlers: {
      GET: async () => dropsGet(await listDrops()),
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET",
            "access-control-max-age": "86400",
          },
        }),
      POST: async ({ request }) => {
        if (!sameOriginPost(request)) {
          return dropsPost({ error: "Submit from this site." }, 403);
        }
        let body: unknown = {};
        try {
          body = await request.json();
        } catch {
          return dropsPost({ error: "invalid_json" }, 400);
        }
        const raw =
          body && typeof body === "object" && !Array.isArray(body)
            ? (body as Record<string, unknown>)
            : {};
        const checked = validateDrop(raw);
        if (!checked.ok) return dropsPost({ error: checked.error }, 400);
        const result = await enqueueDrop(checked.value);
        if (!result.ok) return dropsPost({ error: result.error }, result.status);
        return dropsPost(result.item, result.status);
      },
    },
  },
});
