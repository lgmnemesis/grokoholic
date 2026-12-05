# Chapter-path storyboard — grok.me `/eco` v1

Date: 2026-09-05 · Locked with Bubble  
Playback: Netflix-style **autoplay + scrubber** · Pause / Next / Back always available  
Relations: **glow links live** + **~5s end-of-act constellation recap**  
After film: free roam · jump any act · hold = builder dry names  
Out of v1: Moss, hosting/Edge, shelf edits, fake counts/balances  
Visual: grok.me forest, glass, gold orbits — cinematic, not org-chart HUD  

Honesty banner (persistent, quiet): `Example / explanatory — not a live peer feed. No counts, no balances.`

---

## Global chrome (minimal)

- Act title (soft) · scrubber with act ticks I–VI · pause/play  
- After act VI completes once: **Free roam** · **Acts** jump menu · hint `Hold for names`  
- `← Shelf` link only (optional); **do not** change `/` catalog  
- No Map / Tour / Stack mode switcher · no version pill row · no distribution segmented control in v1  

---

## Act I — What Holochain is (and isn’t)

**Intent:** Orient. Holochain ≠ blockchain; local agents, shared rules, no global ledger boss.

| Beat | On screen | Caption (plain) | Links that glow |
| --- | --- | --- | --- |
| I.1 | Dark forest, single gold orbit, no nodes yet | Holochain is a way for peers to run the same app rules together — without a central server owning the truth. | — |
| I.2 | Split silhouette: chain of blocks (dim, “not this”) vs circle of peers (bright) | It is not a blockchain. No one chain of blocks everyone must agree on forever. | contrast only |
| I.3 | Soft peer dots appear, equal | Each peer keeps their own data and validates what they see. | peer ↔ peer (soft) |
| I.4 | Rules book icon shared among peers | What you share is the **rules** (the DNA) — not a global account database. | peers → rules |
| I.5 | Recap constellation: “Holochain” label + peers + rules | So far: peers + shared rules. No central boss. | freeze 5s |

**Builder hold:** Holochain core / conductor runtime (no version spam unless asked later).

---

## Act II — Agent, keys, conductor, Lair

**Intent:** You are a keypair; your device runs a conductor; secrets live in Lair.

| Beat | On screen | Caption | Links |
| --- | --- | --- | --- |
| II.1 | One creature / agent steps into clearing | An **agent** is a participant — identified by a key pair, not an email account on a server. | — |
| II.2 | Key glow (public/private abstracted) | Your agent ID comes from cryptography. | key → agent |
| II.3 | Glass shell forms around agent: **conductor** | The **conductor** is the local runtime on your device: sandboxes apps, storage, networking, talking to your UI. | agent → conductor |
| II.4 | Small vault glyph: **Lair** | **Lair** holds keys safely for the conductor. | conductor → Lair |
| II.5 | UI firefly outside shell, line into conductor | Your screen talks to the conductor (usually WebSocket) — the UI is not the network. | UI → conductor |
| II.6 | Recap: agent · keys · conductor · Lair · UI | So far: you + local runtime. Still no “the cloud.” | freeze 5s |

**Builder hold:** agent public key (shortened) · conductor · Lair keystore.

---

## Act III — DNA, zome, cell

**Intent:** Apps are rules (DNA); live instance is cell = DNA + agent.

| Beat | On screen | Caption | Links |
| --- | --- | --- | --- |
| III.1 | Glowing rule-sphere: **DNA** | A **DNA** is the executable “rules of the game” for one network. | — |
| III.2 | DNA splits into two gems: integrity / coordinator **zomes** | **Zomes** are modules inside a DNA. Integrity = types & validation. Coordinator = app logic. | DNA → zomes |
| III.3 | DNA settles onto agent → chip: **cell** | A **cell** is this DNA running as *you* — DNA + agent ID. | DNA + agent → cell |
| III.4 | Second seed / tint → second island birth | Change the **network seed** (DNA modifier) and you get a **new isolated network** — separate history. | seed → new island |
| III.5 | Recap: DNA · zomes · cell · seed/clone | So far: rules, modules, your live instance, optional new islands. | freeze 5s |

**Builder hold:** DNA hash (short) · role name · network seed · cell.

---

## Act IV — Peers, Kitsune2, Iroh, bootstrap/relay

**Intent:** Same DNA (+ seed) = same island; discovery via bootstrap/relay; transport Iroh/QUIC.

| Beat | On screen | Caption | Links |
| --- | --- | --- | --- |
| IV.1 | Other agents’ cells join same island | Peers running the **same DNA** (and seed) share one peer network / DHT island. | cells → island |
| IV.2 | Gold shimmer between same-island peers | They gossip and share what’s needed to validate — qualitative shimmer, **not** a peer counter. | gossip edges |
| IV.3 | Distant beacons: **bootstrap** + **relay** | To find each other on the public internet, peers use bootstrap (discovery) and relay (fallback). | cells → bootstrap/relay |
| IV.4 | Clear bright arc vs misty arc | **Iroh** (QUIC) carries traffic. Prefer **direct**; if not, **relayed** (mist). | peer ↔ peer (direct / relayed styles) |
| IV.5 | Caption note | Holochain 0.7 is **Iroh-only** (older WebRTC path is gone). Keep light — no version chrome. | — |
| IV.6 | Recap: island · gossip · bootstrap/relay · Iroh | So far: how peers meet and talk. | freeze 5s |

**Builder hold:** bootstrap_url · relay_url · Kitsune2 · Iroh/QUIC · DNA hash + seed.

---

## Act V — hApp

**Intent:** A hApp packages DNAs (+ optional UI). Still no Moss.

| Beat | On screen | Caption | Links |
| --- | --- | --- | --- |
| V.1 | Bundle wraps one or more DNAs + optional UI | A **hApp** is the installable app bundle: one or more DNAs, often with a UI. | UI + DNAs → hApp |
| V.2 | Bundle opens into conductor → cells light | Installing a hApp in your conductor creates cells for its roles. | hApp → conductor → cells |
| V.3 | Same island, multiple roles if needed | One hApp can expose several DNA roles — still peer networks under the hood. | hApp → roles/cells |
| V.4 | Quiet note (no Moss UI) | How people *ship* UIs varies (standalone shells, etc.). We stay on the hApp idea itself in v1. | — |
| V.5 | Recap: hApp · DNAs · cells in conductor | So far: from rules to a runnable app on your machine. | freeze 5s |

**Builder hold:** .happ / .webhapp · role names · cells created.

---

## Act VI — Unyt (full act)

**Intent:** Mutual-credit accounting as a **layer** peers can run — not a token L1; no balances shown.

| Beat | On screen | Caption | Links |
| --- | --- | --- | --- |
| VI.1 | Second translucent “sky” / sheet above the island | **Unyt** is mutual-credit / accounting infrastructure peers can run — accounts between agents, not a speculative token chain. | Unyt plane appears |
| VI.2 | Two agents, agreement ribbon (no numbers) | Credit is relationship and agreement between peers. | agent ↔ agent (agreement) |
| VI.3 | Unyt shown as hApp/DNA island of its own | Under the hood it still sits on Holochain: agents, DNAs, cells, peers. | Unyt → hApp/DNA/cell stack (reuse prior glyphs) |
| VI.4 | Soft “can plug into other apps” | Other hApps can relate to Unyt for accounting — without Unyt becoming the boss of Holochain. | other hApp ↔ Unyt (optional link) |
| VI.5 | Explicit non-claims | No live balances. No “N users.” Hosting pipelines can wait for a later version. | — |
| VI.6 | Final constellation: Acts I–VI woven | Holochain core + Unyt as a layer. You’re ready to roam. | full freeze 8s · then Free roam CTA |

**Builder hold:** Unyt as Holochain hApp/accounting layer · link to unyt docs mentally (no fake APIs).

---

## End state — Free roam

- Full constellation visible (dim labels); click focuses + 2–3 sentence teach-back  
- Acts menu jumps scrubber to act start  
- Hold node ~400ms → builder names  
- Autoplay off by default in roam; scrubber still works  

---

## Copy don’ts

- Don’t say blockchain synonym · don’t invent rooms API · don’t show Launcher as current · don’t show Moss/Edge in v1 · don’t animate money amounts  

## Acceptance (story)

- [ ] Six acts scrubbable with autoplay  
- [ ] Each act ends with short constellation recap  
- [ ] Links glow when concepts are introduced  
- [ ] Unyt is clearly a layer, not a replacement for Holochain  
- [ ] No Moss/hosting · no fake metrics · shelf untouched  
