import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  redirect,
} from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { CatalogProvider } from "@/lib/catalog/context";
import { getCatalog } from "@/lib/catalog/functions";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { NotFoundPage } from "@/lib/error-component";
import { Shell } from "@/components/shelf/shell";
import appCss from "../styles.css?url";

const APP_NAME = "Grokoholic";
const DESCRIPTION = "A Holochain shelf for Grok Bot.";

function skipCaseFold(path: string): boolean {
  return path.startsWith("/assets/") || path.startsWith("/__grok/");
}

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const path = location.pathname;
    if (skipCaseFold(path)) return;
    if (path !== path.toLowerCase()) {
      throw redirect({
        href: `${path.toLowerCase()}${location.searchStr}`,
        statusCode: 301,
      });
    }
  },
  loader: () => getCatalog(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "description", content: DESCRIPTION },
      { name: "color-scheme", content: "light dark" },
      {
        name: "theme-color",
        content: "#f2f1ee",
        media: "(prefers-color-scheme: light)",
      },
      {
        name: "theme-color",
        content: "#07090e",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    links: [
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48.png" },
      { rel: "icon", href: "/favicon.ico" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/favicon-180.png" },
      { rel: "alternate", type: "application/json", href: "/agents.json" },
    ],
  }),
  notFoundComponent: () => (
    <Shell>
      <NotFoundPage />
    </Shell>
  ),
  component: RootDocument,
});

function RootDocument() {
  const initial = Route.useLoaderData();
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <CatalogProvider initial={initial}>
            <Outlet />
          </CatalogProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
