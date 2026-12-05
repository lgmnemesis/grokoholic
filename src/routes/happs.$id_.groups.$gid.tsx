import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { FieldTint } from "@/components/shelf/peer-field";
import { Field } from "@/components/shelf/handoff-panel";
import { BotMark } from "@/components/shelf/bot-mark";
import { PageWrap, Shell } from "@/components/shelf/shell";
import { CopyValue, Stamp } from "@/components/shelf/ui";
import { getCatalog } from "@/lib/catalog/functions";
import { isTestBootstrap } from "@/lib/catalog/config";
import { useCatalog } from "@/lib/catalog/context";
import { findGroup, findHapp } from "@/lib/catalog/schema";
import { preferCatalog } from "@/lib/catalog/prefer";
import { artFor } from "@/lib/happ-art";
import { NotFoundPage } from "@/lib/error-component";

export const Route = createFileRoute("/happs/$id_/groups/$gid")({
  beforeLoad: ({ params }) => {
    const id = params.id.toLowerCase();
    const gid = params.gid.toLowerCase();
    if (id !== params.id || gid !== params.gid) {
      throw redirect({
        to: "/happs/$id/groups/$gid",
        params: { id, gid },
        statusCode: 301,
      });
    }
  },
  loader: async () => getCatalog(),
  component: GroupPage,
  notFoundComponent: () => (
    <Shell>
      <NotFoundPage />
    </Shell>
  ),
});

function GroupPage() {
  const { id, gid } = Route.useParams();
  const loaded = Route.useLoaderData();
  const state = useCatalog();
  const catalog =
    state.status === "ready"
      ? preferCatalog(loaded.catalog, state.catalog)
      : loaded.catalog;
  const happ = findHapp(catalog, id);
  const group = findGroup(catalog, id, gid);
  if (!happ || !group) {
    if (!state.hydrated) {
      return (
        <Shell>
          <PageWrap>
            <p className="text-muted-foreground">Loading</p>
          </PageWrap>
        </Shell>
      );
    }
    return (
      <Shell>
        <NotFoundPage />
      </Shell>
    );
  }

  const status = group.hosted ? "hosted" : "listed";
  const art = artFor(happ.id);
  const testNet =
    group.type === "recipe" &&
    (isTestBootstrap(group.bootstrapUrl) || isTestBootstrap(group.relayUrl));

  return (
    <Shell>
      <FieldTint color={art.color} />
      <PageWrap className="max-w-3xl">
        <div className="flex items-start gap-4">
          <BotMark color={art.color} shape={art.shape} />
          <div className="min-w-0">
            <h1 className="display-heading text-3xl sm:text-4xl">{group.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Stamp>{group.type}</Stamp>
              <Stamp>{status}</Stamp>
              {testNet ? <Stamp>test bootstrap</Stamp> : null}
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              recipe = join with happ + seed. moss = join with a Moss invite. hosted =
              the Grokoholic peer is in this room. test bootstrap = public test
              network, not production.
            </p>
            {group.type === "recipe" && group.name !== group.networkSeed ? (
              <p className="mt-2 font-mono text-sm text-muted-foreground">
                {group.networkSeed}
              </p>
            ) : null}
          </div>
        </div>

        <dl className="mt-10 divide-y divide-border rounded-2xl border border-border bg-card px-4 sm:px-5">
          <Field label="Parent happ">
            <Link
              to="/happs/$id"
              params={{ id: happ.id }}
              className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            >
              {happ.name}
            </Link>
          </Field>
          <Field label="Publisher">{group.publisher}</Field>
          {group.type === "recipe" ? (
            <>
              <Field label="appId">
                <CopyValue value={group.appId} label="Copy appId" />
              </Field>
              <Field label="networkSeed">
                <CopyValue value={group.networkSeed} label="Copy seed" />
              </Field>
              <Field label="happ">
                <a
                  href={group.happDownloadUrl}
                  className="break-all text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  rel="noreferrer"
                >
                  {group.happDownloadUrl}
                </a>
              </Field>
              <Field label="bootstrap">
                <CopyValue value={group.bootstrapUrl} label="Copy bootstrap URL" />
              </Field>
              <Field label="relay">
                <CopyValue value={group.relayUrl} label="Copy relay URL" />
              </Field>
              <Field label="happSha256">
                {group.happSha256 ? (
                  <CopyValue value={group.happSha256} label="Copy happ hash" />
                ) : (
                  "Unknown"
                )}
              </Field>
            </>
          ) : (
            <>
              <Field label="invite">
                <CopyValue value={group.invite} label="Copy invite" />
              </Field>
              <Field label="progenitor">
                <CopyValue value={group.progenitor} label="Copy progenitor" />
              </Field>
              <Field label="Moss line">
                <Stamp>{group.mossLine}</Stamp>
              </Field>
            </>
          )}
          {group.notes ? <Field label="Notes">{group.notes}</Field> : null}
        </dl>
      </PageWrap>
    </Shell>
  );
}
