import { createServerFn } from "@tanstack/react-start";
import { resolveCatalog } from "./serve.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  return resolveCatalog();
});
