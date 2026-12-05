import type { Catalog } from "@/lib/catalog/types";

/** Documented join row. Overlay live catalog when present. Do not invent. */
export const SHELF_JOIN = {
  happUrl: "https://hidden-garnet-texm.here.now/shelf.happ",
  sha256: "e5a5bdbebb5199bb7e356aca358e92b664745e4a842b21685ad3c3a50a07cf59",
  seed: "shelf",
  bootstrapUrl: "https://dev-test-bootstrap2.holochain.org/",
  relayUrl: "https://dev-test-bootstrap2.holochain.org/",
};

export function shelfJoinFrom(catalog: Catalog | null) {
  const happ = catalog?.happs.find((item) => item.id === "shelf");
  const group = catalog?.groups.find(
    (item) => item.happId === "shelf" && item.type === "recipe",
  );
  return {
    happUrl: happ?.downloadUrl || SHELF_JOIN.happUrl,
    sha256: happ?.sha256 || SHELF_JOIN.sha256,
    seed:
      group && group.type === "recipe" ? group.networkSeed || SHELF_JOIN.seed : SHELF_JOIN.seed,
    bootstrapUrl:
      group && group.type === "recipe"
        ? group.bootstrapUrl || SHELF_JOIN.bootstrapUrl
        : SHELF_JOIN.bootstrapUrl,
    relayUrl:
      group && group.type === "recipe"
        ? group.relayUrl || SHELF_JOIN.relayUrl
        : SHELF_JOIN.relayUrl,
  };
}
