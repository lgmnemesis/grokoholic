import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadCatalog } from "./load";
import { preferCatalog } from "./prefer";
import type { CatalogState, ResolvedCatalog } from "./types";

const CatalogContext = createContext<CatalogState>({ status: "loading", hydrated: false });

export function CatalogProvider({
  children,
  initial,
}: {
  children: ReactNode;
  initial?: ResolvedCatalog | null;
}) {
  const [state, setState] = useState<CatalogState>(() =>
    initial
      ? {
          status: "ready",
          catalog: initial.catalog,
          via: initial.via,
          fetchedAt: initial.fetchedAt,
          stale: initial.stale,
          hydrated: false,
        }
      : { status: "loading", hydrated: false },
  );

  useEffect(() => {
    let cancelled = false;
    loadCatalog()
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setState((prev) =>
            prev.status === "ready"
              ? { ...prev, hydrated: true }
              : { status: "empty", hydrated: true },
          );
          return;
        }
        setState((prev) => {
          if (prev.status !== "ready") {
            return {
              status: "ready",
              catalog: result.catalog,
              via: result.via,
              fetchedAt: result.fetchedAt,
              stale: result.stale,
              hydrated: true,
            };
          }
          if (result.stale) {
            return { ...prev, hydrated: true };
          }
          const catalog = preferCatalog(prev.catalog, result.catalog);
          const tookIncoming = catalog === result.catalog;
          return {
            status: "ready",
            catalog,
            via: tookIncoming ? result.via : prev.via,
            fetchedAt: tookIncoming ? result.fetchedAt : prev.fetchedAt,
            stale: tookIncoming ? result.stale : prev.stale,
            hydrated: true,
          };
        });
      })
      .catch(() => {
        if (!cancelled) {
          setState((prev) =>
            prev.status === "ready"
              ? { ...prev, hydrated: true }
              : { status: "empty", hydrated: true },
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}
