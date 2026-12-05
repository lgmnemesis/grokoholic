import type { Happ } from "@/lib/catalog/types";

export type HappListing = {
  job: string;
  what: string[];
  howAfter: string;
  kindLabel: "App" | "Moss group";
  createTitle: string;
};

const LISTINGS: Record<string, HappListing> = {
  ping: {
    job: "Tiny starter app — create one thing, read it back.",
    what: ["The smallest Grokoholic starter. Create one record, then read it back."],
    howAfter: "",
    kindLabel: "App",
    createTitle: "Create a group",
  },
  notebooks: {
    job: "Shared notes on a peer-to-peer notebook.",
    what: ["Collaborative notes."],
    howAfter: "Do not write notes in Grokoholic chat.",
    kindLabel: "App",
    createTitle: "Create a group",
  },
  unyt: {
    job: "Accounts between peers — not a token.",
    what: ["Mutual credit between peers. No public alliance group on this shelf yet."],
    howAfter: "There is no public alliance group on this shelf yet.",
    kindLabel: "App",
    createTitle: "Create a group",
  },
  board: {
    job: "A shared board you run with peers.",
    what: ["A board happ listed on the public shelf."],
    howAfter: "",
    kindLabel: "App",
    createTitle: "Create a group",
  },
  shelf: {
    job: "Public listing of hApps and groups.",
    what: ["The public shelf listing. Join seed shelf to read it and add to it."],
    howAfter: "After join, list hApps and groups from that listing. That list is the shelf.",
    kindLabel: "App",
    createTitle: "Start a new shelf listing",
  },
  "moss-group": {
    job: "The group DNA Moss uses for a shared group.",
    what: [
      "Install or join via Moss (invite), not as a notebooks recipe. This is the group happ, not a tool you write in.",
    ],
    howAfter: "A recipe seed is not a Moss invite.",
    kindLabel: "Moss group",
    createTitle: "Start a new Moss group",
  },
};

export function listingFor(happ: Pick<Happ, "id" | "name" | "kind" | "description">): HappListing {
  return (
    LISTINGS[happ.id] ?? {
      job: happ.description,
      what: [happ.description],
      howAfter: "",
      kindLabel: happ.kind === "group-dna" ? "Moss group" : "App",
      createTitle: "Create a group",
    }
  );
}

export function groupCountLabel(happId: string, count: number): string {
  if (count === 0) return "";
  return count === 1 ? "1 group" : `${count} groups`;
}
