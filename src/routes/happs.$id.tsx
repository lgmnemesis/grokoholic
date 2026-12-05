import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { FieldTint } from "@/components/shelf/peer-field";
import { Field, HandoffPanel, PromptField } from "@/components/shelf/handoff-panel";
import { BotMark } from "@/components/shelf/bot-mark";
import { HappDoorActions, HappTrust } from "@/components/shelf/happ-ctas";
import { PageWrap, Shell } from "@/components/shelf/shell";
import { CopyValue, Mono, Stamp } from "@/components/shelf/ui";
import { getCatalog } from "@/lib/catalog/functions";
import { isMossCapable, isRecipeCapable } from "@/lib/catalog/config";
import { useCatalog } from "@/lib/catalog/context";
import { findHapp, groupsForHapp } from "@/lib/catalog/schema";
import { preferCatalog } from "@/lib/catalog/prefer";
import { artFor } from "@/lib/happ-art";
import { createMossPrompt, putGroupPrompt, truncateMono } from "@/lib/handoff";
import { groupCountLabel, listingFor } from "@/lib/listing";
import { shelfJoinFrom } from "@/lib/shelf-join";
import type { Group, Happ } from "@/lib/catalog/types";
import { NotFoundPage } from "@/lib/error-component";

export const Route = createFileRoute("/happs/$id")({
  beforeLoad: ({ params }) => {
    const id = params.id.toLowerCase();
    if (id !== params.id) {
      throw redirect({ to: "/happs/$id", params: { id }, statusCode: 301 });
    }
  },
  loader: async () => getCatalog(),
  component: HappPage,
  notFoundComponent: () => (
    <Shell>
      <NotFoundPage />
    </Shell>
  ),
});

function HappPage() {
  const { id } = Route.useParams();
  const loaded = Route.useLoaderData();
  const state = useCatalog();
  const catalog =
    state.status === "ready"
      ? preferCatalog(loaded.catalog, state.catalog)
      : loaded.catalog;
  const happ = findHapp(catalog, id);
  if (!happ) {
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
  const groups = groupsForHapp(catalog, happ.id);
  const recipe = isRecipeCapable(happ.kind) && happ.id !== "unyt" && happ.id !== "shelf";
  const moss = isMossCapable(happ.kind);
  const art = artFor(happ.id);
  const listing = listingFor(happ);
  const createId = moss ? "create-moss" : "create-recipe";
  const emptyLabel = groupCountLabel(happ.id, groups.length);
  const canCreate = recipe || moss;
  const shelf = happ.id === "shelf";
  const join = shelf ? shelfJoinFrom(catalog) : null;

  return (
    <Shell>
      <FieldTint color={art.color} />
      <PageWrap>
        <div className="flex items-start gap-4">
          <BotMark color={art.color} shape={art.shape} className="size-16" />
          <div className="min-w-0">
            <h1 className="display-heading text-3xl sm:text-4xl" style={{ color: art.color }}>
              {happ.name}
            </h1>
            <p className="mt-2 max-w-2xl text-base text-muted-foreground sm:text-lg">
              {listing.job || happ.description}
            </p>
            <div className="mt-3">
              <HappTrust happ={happ} />
            </div>
          </div>
        </div>

        {happ.description && happ.description !== listing.job ? (
          <section className="mt-10 max-w-2xl">
            <h2 className="display-heading text-2xl">What it is</h2>
            <div className="mt-4 space-y-3 text-foreground">
              <p>{happ.description}</p>
            </div>
          </section>
        ) : null}

        <div className="mt-8 max-w-2xl">
          <HappDoorActions happ={happ} />
        </div>

        <section className="mt-10 max-w-2xl">
          <h2 className="display-heading text-2xl">How to use</h2>
          {shelf ? (
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground sm:text-base">
              <li>
                Get Grokoholic from the header.
              </li>
              <li>Install shelf.happ with seed shelf on the test bootstrap/relay.</li>
              <li>List hApps and groups from that listing. That list is the shelf.</li>
            </ol>
          ) : (
            <>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground sm:text-base">
                <li>Get Grokoholic from the header.</li>
                <li>Ask it to join a group below (or create one)</li>
              </ol>
              {listing.howAfter ? (
                <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
                  {listing.howAfter}
                </p>
              ) : null}
            </>
          )}
        </section>

        <details className="mt-10 max-w-2xl rounded-xl border border-border bg-card/70 px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Advanced</summary>
          <dl className="mt-3 divide-y divide-border border-t border-border text-sm">
          {shelf && join ? (
            <>
              <Field label="happ">
                <a
                  href={join.happUrl}
                  className="break-all text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  rel="noreferrer"
                >
                  {join.happUrl}
                </a>
              </Field>
              <Field label="sha256">
                <CopyValue value={join.sha256} label="Copy sha256" />
              </Field>
              <Field label="seed">
                <Mono>{join.seed}</Mono>
              </Field>
              <Field label="bootstrap">
                <Mono>{join.bootstrapUrl}</Mono>
              </Field>
              <Field label="relay">
                <Mono>{join.relayUrl}</Mono>
              </Field>
            </>
          ) : (
            <>
              <Field label="HDK track">
                <Stamp>{happ.hdkLine}</Stamp>
              </Field>
              <Field label="happ hash">
                {happ.sha256 ? <CopyValue value={happ.sha256} label="Copy happ hash" /> : "Unknown"}
              </Field>
              <Field label="Download">
                <a
                  href={happ.downloadUrl}
                  className="break-all text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                  rel="noreferrer"
                >
                  {happ.happFilename || happ.downloadUrl}
                </a>
              </Field>
              {happ.githubRepo ? (
                <Field label="GitHub">
                  <a
                    href={`https://github.com/${happ.githubRepo}`}
                    className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                    rel="noreferrer"
                  >
                    {happ.githubRepo}
                  </a>
                </Field>
              ) : null}
            </>
          )}
          </dl>
        </details>

        <h2 id="groups" className="mt-12 display-heading scroll-mt-20 text-2xl">Groups</h2>
        {groups.length === 0 ? (
          <p className="mt-4 text-muted-foreground">
            {emptyLabel}
            {canCreate ? (
              <>
                .{" "}
                <a
                  href={`#${createId}`}
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                >
                  Create one.
                </a>
              </>
            ) : (
              "."
            )}
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {groups.map((group) => (
              <GroupCard key={group.id} happId={happ.id} group={group} />
            ))}
          </ul>
        )}

        {canCreate ? (
          <>
            <h2 className="mt-12 display-heading text-2xl">Create a group</h2>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {recipe ? <RecipeCreateCard title={listing.createTitle} happ={happ} /> : null}
              {moss ? <MossCreateCard title={listing.createTitle} happId={happ.id} /> : null}
            </div>
          </>
        ) : null}
      </PageWrap>
    </Shell>
  );
}

function RecipeCreateCard({ title, happ }: { title: string; happ: Happ }) {
  return (
    <section
      id="create-recipe"
      className="space-y-3 rounded-2xl border border-border bg-card p-5"
    >
      <h3 className="text-base font-medium">{title}</h3>
      <HandoffPanel prompt={putGroupPrompt(happ)} />
    </section>
  );
}

function MossCreateCard({ title, happId }: { title: string; happId: string }) {
  const [name, setName] = useState("");
  return (
    <section
      id="create-moss"
      className="space-y-3 rounded-2xl border border-border bg-card p-5"
    >
      <h3 className="text-base font-medium">{title}</h3>
      <PromptField
        label="Proposed name"
        value={name}
        onChange={setName}
        placeholder="short slug"
      />
      <HandoffPanel prompt={createMossPrompt(happId, { name })} />
    </section>
  );
}

function GroupCard({ happId, group }: { happId: string; group: Group }) {
  const seedOrInvite = group.type === "recipe" ? group.networkSeed : group.invite;
  return (
    <li>
      <Link
        to="/happs/$id/groups/$gid"
        params={{ id: happId, gid: group.id }}
        aria-label={`${group.name} group`}
        className="block cursor-pointer rounded-2xl border border-border bg-card p-4 text-foreground no-underline transition-colors duration-300 hover:border-foreground/20 hover:bg-muted/40"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-medium underline decoration-border underline-offset-4">
            {group.name}
          </span>
          <Stamp>{group.type}</Stamp>
          {group.type === "recipe" && group.hosted ? <Stamp>hosted</Stamp> : null}
          {group.type === "moss" ? (
            <Stamp>{group.hosted ? "hosted" : "listed"}</Stamp>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {group.type === "recipe" ? "Seed " : "Invite "}
          <Mono>{truncateMono(seedOrInvite)}</Mono>
        </p>
      </Link>
    </li>
  );
}
