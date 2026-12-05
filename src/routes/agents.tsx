import { createFileRoute, Outlet } from "@tanstack/react-router";
import { getCatalog } from "@/lib/catalog/functions";

export const Route = createFileRoute("/agents")({
  loader: async () => getCatalog(),
  component: () => <Outlet />,
});
