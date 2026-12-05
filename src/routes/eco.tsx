import { createFileRoute } from "@tanstack/react-router";
import { EcoFilm } from "@/components/eco/film";
import { Shell } from "@/components/shelf/shell";

export const Route = createFileRoute("/eco")({
  head: () => ({
    meta: [
      { title: "Holochain · Grokoholic" },
      {
        name: "description",
        content:
          "Peers. Rules. Islands. Apps you run yourself — without a central boss of the truth.",
      },
    ],
  }),
  component: EcoPage,
});

function EcoPage() {
  return (
    <Shell>
      <EcoFilm />
    </Shell>
  );
}
