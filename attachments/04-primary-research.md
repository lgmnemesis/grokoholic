# Holochain Eco — Primary-Pass Research (2026-09-05)

Research date: **2026-09-05** (Asia/Jerusalem).  
Method: official docs, blogs, GitHub orgs (`holochain`, `Holo-Host`, `lightningrodlabs`, `unytco`). No invented metrics, peer counts, balances, or product claims.

---

## Executive summary

- **Holochain 0.7.0** is the **current recommended** core release for general use ([compatibility table](https://developer.holochain.org/resources/compatibility/holochain-0.7/)).
- For 0.7: **hdk 0.7.0**, **hdi 0.8.0**, JS client **0.21.0**, Rust client **0.9.0**, Kitsune2 bootstrap server **0.5.0**, Lair **0.7.1**.
- **0.7 is a clean break** from 0.6: rewritten Action model, **no DB migration**, DNA hashes change, wire/DB incompatible ([upgrade guide](https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/), [Dev Pulse 156](https://blog.holochain.org/dev-pulse-156-holochain-0-7-0-faster-simpler-apple-scented/); released ~30 Jul 2026 per blog).
- Networking: **Iroh over QUIC** is the only transport in 0.7; **tx5/WebRTC removed**. Peer discovery + relay via **kitsune2-bootstrap-srv** (`bootstrap_url` + `relay_url`) ([network howto](https://developer.holochain.org/resources/howtos/running-network-infrastructure/)).
- Core stack terms (confirmed): **agent**, **DNA**, **zome** (integrity/coordinator), **cell** (DNA + agent ID), **hApp**, **conductor** ([app architecture](https://developer.holochain.org/concepts/2_application_architecture/)).
- **Holo Host** ships **Edge Node** (always-on conductor containers), **HolOS / Holo Node OS** (ISO for HoloPorts & PCs), and **Holo Node Manager** (local onboarding UI). Roadmap marks many items Shipped; some hosting-economy items **In progress** ([holo.host roadmap](https://holo.host/product/roadmap/)).
- **Unyt** = peer-to-peer mutual-credit / accounting infrastructure on Holochain; used for Holo hosting accounting demos; also runs as a Moss tool ([unyt.co/docs](https://unyt.co/docs/)).
- **Edge Node** variants: standard (**log-sender**) and **edgenode-harvester** (invoice aggregation into Unyt) ([Holo-Host/edgenode](https://github.com/Holo-Host/edgenode)).
- **Moss** = Weave “Frame” / Holochain runtime for composing group **Tools** (hApps); not the same as Launcher ([moss README](https://github.com/lightningrodlabs/moss), [LRL site](https://lightningrodlabs.org/)).
- **Lightning Rod Labs** public projects include Moss, Acorn, Vines, Notebooks, Converge, Who’s In?, Slate, SnapMail, Where, Place, Syn, REA PlaySpace, ZipZap, Presence (video), etc. ([lightningrodlabs.org](https://lightningrodlabs.org/), GitHub org).
- **YOAI**: **no public Holochain-ecosystem documentation found** in this pass (GitHub search total 0 for `yoai holochain`).
- **Holochain Launcher + App Store**: officially **paused / not actively maintained**; usable with Holochain **0.4**, **not expected for 0.5+**; prefer standalone/kangaroo ([launcher README](https://github.com/holochain/launcher/), [issue #5546](https://github.com/holochain/holochain/issues/5546) created 2025-12-31, closed 2026-01-14; [dev docs](https://developer.holochain.org/get-started/4-packaging-and-distribution)).
- **“Agent cards”**: **not found** as an official Holochain/Holo/Unyt/Moss term in primary sources reviewed; treat as **unknown/unverified** for this eco map.
- **“Rooms”**: not a Holochain core term; closest confirmed separators are **DNA networks**, **network seed** / DNA modifiers (clones), and Moss **groups** / Weave **Tools**.

---

## 1. Holochain core & HDK/HDI

### Current stable vs latest / what 0.7 means

| Claim | Source |
| --- | --- |
| Holochain **0.7.0** is **recommended** for general use | [0.7 compatibility table](https://developer.holochain.org/resources/compatibility/holochain-0.7/) (fetched 2026-09-05) |
| 0.7 = clean break: Action model rewrite; **Iroh-only** transport; **no data migration**; DNA hashes & DB renamed/incompatible with 0.6 | [0.6→0.7 upgrade](https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/), [Dev Pulse 156](https://blog.holochain.org/dev-pulse-156-holochain-0-7-0-faster-simpler-apple-scented/) |
| Blog states 0.7.0 released **30 July** (year implied by blog context / 2026 posts) alongside Holo Ventures / HOT→HoloFuel livestream mention | Dev Pulse 156 |

**Versioning rules** ([compatibility general guidance](https://developer.holochain.org/resources/compatibility/)):

- “Holochain version” refers to the `holochain` core library; conductor / `hc` / `hcterm` follow it.
- Compatible **hdk** shares the core’s most-significant number.
- **hdi**’s most-significant number is **one higher** than core (e.g. holochain 0.7 → hdi 0.8.x).
- Scaffolding / hc-spin major ≈ core × 100 (0.7 → 0.700.x).

### Compatibility table (0.7 recommended line)

From [Holochain 0.7 Compatibility Table](https://developer.holochain.org/resources/compatibility/holochain-0.7/) (as of fetch 2026-09-05):

| Component | Latest compatible version |
| --- | --- |
| `holochain` core / conductor | 0.7.0 |
| `hc` CLI | 0.7.0 |
| `hc-scaffold` | 0.700.0 |
| `hc-spin` | 0.700.0 |
| `hcterm` | 0.7.0 |
| Kitsune2 bootstrap server | 0.5.0 |
| Lair keystore | 0.7.1 |
| `hdk` | 0.7.0 |
| `hdi` | 0.8.0 |
| JS client `@holochain/client` | 0.21.0 |
| Rust client | 0.9.0 |
| kangaroo-electron template | commit `cf5a7f1` |

Upgrade Cargo pins shown officially: `hdi = "=0.8.0"`, `hdk = "=0.7.0"` ([upgrade guide](https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/)).

**Note:** Tables change; always re-check the live page before pinning.

### Key concepts (agent, DNA, zome, cell, hApp, conductor)

Confirmed from [Application Architecture](https://developer.holochain.org/concepts/2_application_architecture/) and [Glossary](https://developer.holochain.org/resources/glossary):

| Term | Meaning (official) |
| --- | --- |
| **Agent / participant** | Human or bot identified by a public/private key pair (agent ID). |
| **Conductor** | Local runtime: sandboxes hApp code, signing, storage, local client RPC, peer networking. |
| **hApp** | Bundle of one or more DNAs (+ optional UI/client). |
| **DNA** | Executable “rules of the game”; integrity + coordinator zomes; own network/DHT. |
| **Zome** | WASM module in a DNA. **Integrity** = types/validation (HDI). **Coordinator** = app logic/API (HDK). |
| **Cell** | Live instance = **DNA + agent ID** in a conductor; member of that DNA’s peer network. |
| **Network seed / properties** | DNA modifiers; changing seed **clones** DNA → new isolated network/history. |
| **Client** | UI or script talking to conductor over WebSocket. |

HDK/HDI roles: integrity zomes lean on **hdi**; coordinator zomes on **hdk** ([Zomes build guide](https://developer.holochain.org/build/zomes/)).

---

## 2. Networking: kitsune2, Iroh

### Kitsune2

- Introduced as wire/gossip stack in Holochain **0.5** (incompatible with ≤0.4) ([0.4→0.5 upgrade](https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.5/)).
- Production helper binary: **`kitsune2-bootstrap-srv`** (image e.g. `ghcr.io/holochain/kitsune2_bootstrap_srv:v0.5.0` for the 0.7 line) ([running network infrastructure](https://developer.holochain.org/resources/howtos/running-network-infrastructure/)).

### Iroh

- **Iroh over QUIC** is the **only** network transport in Holochain **0.7**; tx5/WebRTC **removed**; conductor fields `signal_url` / `webrtc_config` gone ([0.6→0.7 upgrade](https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/), Dev Pulse 156).
- Config uses **`bootstrap_url`** and **`relay_url`** (JS client: `signalingServerUrl` → `relayServerUrl`).
- Local iroh relay may need `network.advanced.irohTransport.relayAllowPlainText: true`.

### How peers discover / connect (documented)

From the **0.7-oriented** network howto ([same page](https://developer.holochain.org/resources/howtos/running-network-infrastructure/)):

1. Peers need bootstrap + relay services to discover each other and establish **direct peer-to-peer Iroh** connections.
2. Same server can provide **peer discovery**, **relay fallback** when direct connect fails, optional auth.
3. Production mode also mentions **QUIC Address Discovery** on UDP **7842** so peers can learn public addresses.
4. Public **test** bootstrap: `https://dev-test-bootstrap2.holochain.org/` — **not** for production (low bandwidth, no uptime guarantees).
5. All agents in a DNA must use the **same** bootstrap/relay servers to find each other ([operating a hApp](https://developer.holochain.org/build/operating-a-happ/) — note: some paragraphs on that page may still describe older WebRTC wording; the dedicated howto + 0.7 upgrade are authoritative for 0.7).

**Gap:** Exact kitsune2 internal protocol details beyond “wire protocol / gossip” are thin on the developer portal; deeper design lives in `holochain/kitsune2` and core design docs.

---

## 3. Holo Host / HoloPort / Node Manager

Status language **only** from official Holo sources.

### Holo Host (org / product surface)

- Site: [holo.host](https://holo.host) — “Always-on Holochain nodes and HTTP gateways, run by independent operators” (org schema on roadmap page).
- Product roadmap: [holo.host/product/roadmap/](https://holo.host/product/roadmap/) (fetched 2026-09-05). Labels milestones **Shipped**, **In progress**, or **Planned**.

Examples of **Shipped** (roadmap wording): EdgeNode, HolOS versions, EdgeNode Holochain 0.6 support, Unyt accounting integration & testing, Wind Tunnel integration, HolOS hardening, **Holo Node OS Image**, **Holo Node Manager**, Web Conductor / H2HC Linker alphas & betas, HOT→HoloFuel technical migration **test**.

Examples of **In progress** (roadmap wording): HOT Hosting Utility Integration; Hosts Earn HoloFuel for Wind Tunnel and Always-on Node Hosting.

### Edge Node

- Open-source OCI container running a Holochain conductor + tools for always-on hApp nodes ([edgenode README](https://raw.githubusercontent.com/Holo-Host/edgenode/main/README.md) — states Holochain **0.7.0** conductor).
- Holo blog: foundation toward hosting marketplace, not the full marketplace yet ([Holo Forward](https://holo.host/blog/holo-forward-Cf5h1g8UhaZ/)).

### HoloPort

- Hardware class that HolOS / Edge Node is built and tested to run on (Holo blog + HolOS guides). Not re-specified as a new SKU in this pass; treat as **existing host hardware** targeted by HolOS installers.
- [holo-node-iso](https://github.com/Holo-Host/holo-node-iso): “turn your hardware (like a HoloPort or a standard PC) into a dedicated edge node.”

### HolOS / Holo Node OS

- Lightweight / Fedora CoreOS–based ISO for dedicated nodes ([roadmap](https://holo.host/product/roadmap/), [holo-node-iso](https://github.com/Holo-Host/holo-node-iso)).
- Modes documented in holo-node-iso: **Edge Node Mode**, **Wind Tunnel Mode**.

### Holo Node Manager

- Lightweight Rust binary: local web UI (port 8080) for onboarding, SSH keys, AI agent toggling, hardware mode switching, hourly self-update from GitHub Releases ([Holo-Host/node-manager](https://github.com/Holo-Host/node-manager), roadmap).
- Access pattern documented: `http://holo.local:8080` (or IP:8080).

**Do not invent:** host counts, earnings, HOT balances, or marketplace live-ness beyond roadmap labels.

---

## 4. Unyt (mutual credit / accounting)

### What it is (official)

From [unyt.co/docs](https://unyt.co/docs/) (fetched 2026-09-05):

- Peer-to-peer **accounting infrastructure**: currencies, smart agreements, bridging, multi-currency trades — **without** central servers, miners, or platform middlemen.
- Built on **Holochain**; each deployment is a **Unyt Alliance** (template you customize, not a single global app).
- Issuance models include **mutual credit** among other options (currency design section).
- Preconfigured example apps (v0.54.0 docs): **Holo Hosting**, **Infrastructure Marketplace**.
- Can be distributed standalone or via **Moss** Tool Library.
- Related GitHub: [unytco/unyt-sandbox](https://github.com/unytco/unyt-sandbox), [unytco/unyt-sandbox-iroh](https://github.com/unytco/unyt-sandbox-iroh), [smart_agreement_library](https://github.com/unytco/smart_agreement_library).

### Relation to Holochain / Holo

- Unyt docs: runs on Holochain; Holo Hosting example demonstrates proof-of-service billing / invoicing / bridging (incl. HOT on EVM in demos).
- Holo roadmap: EdgeNode Unyt accounting integration **Shipped**; HOT hosting utility integration **In progress**; hosts earn HoloFuel path **In progress**.
- Unyt blog: Edge Nodes + log-sender / log-harvester billing flow ([Elegant Billing for the Machine Economy](https://unyt.co/blog/elegant-billing-for-the-machine-economy/)).

Official docs hub: https://unyt.co/docs/

---

## 5. Edge Node / log-sender / harvester

Sources: [Holo-Host/edgenode](https://github.com/Holo-Host/edgenode), [LOG_SENDER_QUICKSTART](https://raw.githubusercontent.com/Holo-Host/edgenode/main/docker/LOG_SENDER_QUICKSTART.md), [LOG_HARVESTER_QUICKSTART](https://github.com/Holo-Host/edgenode/blob/main/docker/LOG_HARVESTER_QUICKSTART.md), Unyt billing blog.

| Piece | Purpose (documented) |
| --- | --- |
| **Edge Node** | Always-on Holochain conductor container for hosting hApps / DHT availability when user peers are offline. |
| **log-sender** | On standard edgenode: ships usage / proof-of-service style logs to a **log-collector** for Unyt resource accounting; wired via env + hApp config `economics` section. |
| **edgenode-harvester / log-harvester** | Reads from log-collector, aggregates usage, parks invoices on Unyt agreements via embedded conductor + `unyt.happ`. |
| **log-collector** | Drop-off service for logs (Unyt docs/blog mention Cloudflare Worker demo; operators can choose endpoint). |

Fit: **hosting/ops → accounting**. Edge Node does work; log-sender documents it; harvester bills via Unyt smart agreements.

Upstream log-sender guide referenced: https://github.com/unytco/log-sender/blob/main/LOG_SENDER_USER_GUIDE.md

---

## 6. Moss

Confirmed:

- **Reference implementation of a Frame for The Weave** — also described as a **Holochain runtime** for groups to compose custom **Tool** suites ([moss README](https://github.com/lightningrodlabs/moss), [lightningrodlabs.org](https://lightningrodlabs.org/)).
- Components: group-management DNA + pattern for Tool DNAs; **each group and each Tool is its own private P2P network**.
- Formerly called **We**.
- Downloads: https://theweave.social/moss/#download / https://moss.social; Tool authoring: https://dev.theweave.social/build/overview.html
- Relation to hApps: Tools are Holochain hApps/webhapps adapted to Weave APIs; Moss hosts/composes them for a group (also listed as a distribution path in Holochain packaging docs).

**Not:** Holochain Foundation Launcher; Moss is LRL / Weave groupware shell+runtime.

**Gap:** Exact Holochain conductor version Moss ships at a given release must be read from that release’s notes (varies; DeepWiki scrapes are not primary).

---

## 7. Lightning Rod Labs — public hApps / projects

From [lightningrodlabs.org](https://lightningrodlabs.org/) and [github.com/lightningrodlabs](https://github.com/lightningrodlabs) (names as published):

| Name | Public description (short) |
| --- | --- |
| **Moss** | Weave Frame / group collaboration runtime |
| **Acorn** | P2P project management (alpha per Acorn README) |
| **Vines** | Chat capacity for The Weave / Moss |
| **Notebooks** | Real-time collaborative Markdown |
| **Converge** | Criteria-driven decision making |
| **Who’s In?** | Participation-contingent collective action |
| **Slate** | Real-time collaborative drawing (Excalidraw + Syn) |
| **SnapMail** | P2P email (Holochain update of historic SnapMail) |
| **Where** | Group “whereness” / shared maps |
| **Holochain Place** | Place-style collaborative canvas |
| **Syn** | Library/zomes for real-time collaboration |
| **REA PlaySpace** | REA / ValueFlows accounting playspace |
| **ZipZap** | Ephemeral chat via signalling (no stored data) |
| **Presence** | P2P video calls (repo on LRL org; also third-party Weave tools exist) |
| Others on org | e.g. Sweet (spreadsheet), tools-library, weave-tool-curation, membranes, etc. |

Do not claim usage metrics.

---

## 8. YOAI

**Finding:** Little-to-no public Holochain-ecosystem information found in this primary pass.

- GitHub search `yoai holochain`: **total_count 0** (API, 2026-09-05).
- Not mentioned on lightningrodlabs.org, unyt.co/docs, developer.holochain.org, or holo.host roadmap in fetches for this pass.

**Status:** Unknown / unverified — do not invent product claims. Revisit if Bubble/internal sources define it.

---

## 9. Launcher / app-store status

| Fact | Source / date |
| --- | --- |
| Launcher README **WARNING**: not actively maintained; OK for Holochain **0.4**; **0.5+ not expected**; prefer kangaroo-electron | [holochain/launcher](https://github.com/holochain/launcher/) README (fetched 2026-09-05); latest stable cited as Holochain **v0.4.1** / launcher **v0.400.0** |
| Team issue “Pause maintenance of downstream tools” lists Launcher; created **2025-12-31**, closed **2026-01-14** | [holochain/holochain#5546](https://github.com/holochain/holochain/issues/5546) |
| Dev portal: “**Launcher development is on hold**”; App Store relies on large DHT; recommend standalone apps | [Packaging & distribution](https://developer.holochain.org/get-started/4-packaging-and-distribution) |

**Surprise / status callout:** Launcher + built-in App Store are **paused**, not the primary distribution path for modern (0.5–0.7) hApps. Current paths emphasized: **kangaroo-electron / kangaroo-tauri**, **Moss Tools**, **p2p Shipyard** (darksoil), self-hosted Edge Node.

---

## Explicit gaps / unverified

1. **YOAI** — no public docs found.
2. **Agent cards** — not an official Holochain/Holo/Unyt/Moss term in sources reviewed (unrelated “HoloScript” GitHub hits are third-party; do not map into core eco).
3. **Rooms** — not core Holochain vocabulary; map via DNA / network seed / Moss groups instead.
4. **Operating-a-hApp** page still mixes older WebRTC wording with kitsune2 era — prefer 0.7 upgrade + network howto for transport truth.
5. **Moss Holochain version** per release — check release artifacts, not assumed = 0.7.
6. **Holo marketplace “live” economics** — roadmap has In-progress items; do not claim full marketplace is live.
7. **Peer/host counts, HF/HOT balances, earnings** — not sourced; omit.

---

## Canonical link index

| Topic | URL |
| --- | --- |
| Dev portal | https://developer.holochain.org/ |
| 0.7 compatibility | https://developer.holochain.org/resources/compatibility/holochain-0.7/ |
| 0.6→0.7 upgrade | https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/ |
| Network infra howto | https://developer.holochain.org/resources/howtos/running-network-infrastructure/ |
| App architecture | https://developer.holochain.org/concepts/2_application_architecture/ |
| Glossary | https://developer.holochain.org/resources/glossary |
| Dev Pulse 156 | https://blog.holochain.org/dev-pulse-156-holochain-0-7-0-faster-simpler-apple-scented/ |
| Packaging / Launcher note | https://developer.holochain.org/get-started/4-packaging-and-distribution |
| Launcher repo | https://github.com/holochain/launcher/ |
| Pause issue | https://github.com/holochain/holochain/issues/5546 |
| Holo roadmap | https://holo.host/product/roadmap/ |
| Edge Node | https://github.com/Holo-Host/edgenode |
| Node Manager | https://github.com/Holo-Host/node-manager |
| Holo Node ISO | https://github.com/Holo-Host/holo-node-iso |
| Unyt docs | https://unyt.co/docs/ |
| Moss | https://github.com/lightningrodlabs/moss |
| The Weave | https://theweave.social |
| LRL | https://lightningrodlabs.org/ |
