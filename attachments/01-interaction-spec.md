# Living ecosystem flow — interaction spec

For: Bubble / grok.me · Grokoholic  
Date: 2026-09-05  
Composition (approved): **1 Island explorer = home** · **2 Install story = How it works tour** · **3 Cross-section + credit = advanced overlay**  
Grounded in: `/workspace/holochain-eco/research/layer-model.md`  
Rule: no invented peer counts, balances, or product claims. Status badges only from sources.

---

## Product shape

| Mode | Role | Entry |
| --- | --- | --- |
| **Home** | Spatial exploration of DNA islands | Default landing |
| **Tour** | Scrubbable narrative of how a peer joins | “How it works” control |
| **Overlay** | Stack cross-section + optional Unyt plane | Toggle from Home (or Tour pause) |

Modes share one scene graph. Tour and Overlay **dim or annotate** Home; they do not replace the underlying island model.

---

## Shared scene graph (data truth)

### Node types (accurate names only)

| Node | Meaning | Visual hint |
| --- | --- | --- |
| **Agent** | Keyed participant | Dot / card stub (not “account”) |
| **Conductor** | Local runtime (+ Lair implied) | Shell around agent on a device |
| **Cell** | DNA + agent ID | Chip under conductor |
| **DNA island** | One network = DNA hash (+ optional **network seed**) | Terrain / membrane |
| **hApp / Tool** | Bundle of DNA roles; Moss: Tool in a group | Bundle badge on cells |
| **Bootstrap / relay** | kitsune2-bootstrap-srv endpoints | Hub glyphs off-island |
| **Edge Node** | Always-on hosted conductor peer | Anchored peer on island |
| **Moss group** | Weave Frame composing Tools | Soft ring linking Tool islands for one group |
| **Unyt alliance / agreement** | Credit-plane only | Separate plane nodes |
| **Gap** | YOAI, agent cards (unverified) | Dashed “unknown” placard — never pretend core |

### Edge types

| Edge | Means | Style |
| --- | --- | --- |
| hosts | Conductor hosts cell | Short solid |
| member_of | Cell ∈ DNA island | Membership |
| gossip / DHT | Same-island peer relation | Soft pulse (qualitative) |
| discovery | Cell/island → bootstrap | Dashed |
| relay_path | Via relay when not direct | Dashed alternate |
| iroh_direct | Peer↔peer when direct | Solid transport |
| provision | HoloPort → HolOS → Node Manager → Edge | Hosting ladder |
| log_pipeline | Edge → log-sender → collector → harvester → agreement | Credit plane only |
| distribution | How UI arrived (kangaroo / Moss / Edge / Launcher paused) | Badge, not a peer edge |

### Honesty constraints (non-negotiable)

1. Never show a live “N peers online” unless a real feed exists and is labeled with source.
2. Motion = membership change, connection *kind* (direct vs relayed), tour scrub — not fake churn.
3. Status chips: **Shipped / In progress / Paused / Unknown** only when tied to a known source (e.g. Launcher = Paused; Holo roadmap items as labeled).
4. Version gate: default scene assumes **Holochain 0.7** (Iroh-only). Optional filter for older series; Launcher lights only under **0.4**.
5. “Rooms” UI copy → **DNA island** or **Moss group**. “Seeds” → **network seed** (clone = new island).
6. Agent cards / YOAI → **Unknown** placards until primary docs appear.

---

## Mode 1 — Home: Island explorer

### Camera & layout

- **Default frame:** one primary DNA island, ~60–70% of viewport; 1–2 neighbor islands half-visible at edges (different DNA or different network seed).
- **Pan / zoom:** free. Zoom out reveals more islands; zoom in focuses one island’s agents/cells.
- **Depth cue:** islands at same “membrane” depth; bootstrap/relay float in a thin infrastructure band above/below, not on the DHT plane.

### Primary interactions

| Action | Result |
| --- | --- |
| Click island (empty) | Select membrane; show DNA hash (short) + network seed if any; list roles/hApp name if known |
| Click agent | Expand: conductor → cells (role names) → which island each cell sits on |
| Click cell | Highlight its DNA island; show “same seed = same history” tip |
| Drag to neighbor island | Travel; brief “new network seed / different DNA = isolated history” toast |
| Click bootstrap or relay hub | Explain discovery vs relay fallback; link style legend |
| Toggle “Edge Node” | Place/remove always-on peer on current island; caption: keeps DHT warm — not a central server |
| Toggle “Moss group ring” | Soft ring connecting Tool islands that belong to one Weave group |
| Hover transport edge | Tooltip: Direct Iroh / Relayed |
| Open legend | Edge styles + status badges |

### Home UI chrome (minimal)

- Title: ecosystem / current island label  
- Controls: **How it works** (→ Tour) · **Stack** (→ Overlay) · **Version: 0.7** · Legend  
- Optional distribution switcher (see below) as a small segmented control — changes *badges* on agents, not peer counts  

### Home motion rules

- Idle: slow membrane breathing; occasional soft “gossip shimmer” between same-island peers (decorative, unlabeled as count).
- On join (if later wired to real events): agent fades in → cell chip appears → dashed discovery flash → solid or dashed transport.
- On seed change demo: island splits / new island births with “clone → new island” caption.
- No random peer spawn loops.

### Home empty / sparse states

- If few demo agents: show 3–5 **example** agents clearly marked **Example data** (not live).
- Gap placards docked at map edge: YOAI · Agent cards — click opens “not in official docs yet.”

---

## Mode 2 — Tour: Install story path

### Purpose

Teach the causal chain without leaving the shared scene. Scrubbable; autoplay optional.

### Steps (default narrative)

| # | Step | Scene focus | Caption (plain) |
| --- | --- | --- | --- |
| 0 | Arrive | Distribution switcher highlighted | How you get the app |
| 1 | Pick shell | One of: kangaroo / Moss Tool / Edge always-on / Launcher (Paused badge) | Launcher is paused (0.4-era); prefer kangaroo or Moss for 0.7 |
| 2 | Agent + conductor | Agent expands to conductor | Your device runs a conductor (keys in Lair) |
| 3 | Cell forms | Cell chip on DNA island | Cell = this DNA + your agent |
| 4 | Discover | Dashed lines to bootstrap (+ relay) | Same bootstrap/relay so peers can find each other |
| 5 | Connect | Solid Iroh or dashed relay | Prefer direct; relay if needed |
| 6 | Optional Edge | Edge Node on island | Always-on peer; same rules, stays up |
| 7 | Optional Unyt | Fade toward credit plane teaser | Hosting work can invoice via Unyt — open Stack for full plane |

### Tour chrome

- Timeline scrubber + play/pause + step next/back  
- “Exit tour” returns to Home with last step’s selection kept  
- Cannot invent success metrics; step 6–7 marked **optional**

### Tour motion

- Camera eases to each focus region (~400–600ms).  
- Previous highlights dim to 40%; current at 100%.  
- Scrubbing backward reverses highlights; does not delete nodes.

---

## Mode 3 — Overlay: Cross-section + credit plane

### Purpose

Power users / builders see dependency stack and hosting economics **without** fake balances.

### Layout

- **Left / bottom drawer or split:** vertical cross-section  
  `Client UI → Conductor+Lair → hApp → Cell → DNA island → Kitsune2 bootstrap/relay → Iroh`  
  Optional branch: `Moss Frame → Tools (per-group)`  
  Optional branch: `HoloPort → HolOS → Node Manager → Edge Node`
- **Credit plane:** separate layer, toggled **Credit**  
  `Edge Node → log-sender → collector → harvester → Unyt agreement / RAVE`  
  Arrows = pipeline direction only; amounts = **hidden** or “example invoice shape” clearly labeled if ever shown.

### Overlay interactions

| Action | Result |
| --- | --- |
| Click stack row | Highlight corresponding Home nodes |
| Toggle Credit | Morph/fade credit plane; Home islands stay visible underneath at low opacity |
| Click status chip | Source note (e.g. Launcher paused → issue/README era) |
| Click Unknown row | Gap detail (YOAI, agent cards) |

### Overlay motion

- Cross-section slides in; Home desaturates slightly.  
- Credit plane rises on Z or slides as a sheet — never mixes Unyt nodes into DHT island membership.

---

## Distribution switcher (shared)

Segmented control affecting **presentation**, not inventing topology:

| Option | Effect |
| --- | --- |
| Kangaroo | Agents badged standalone Electron-style shell |
| Moss Tool | Show Moss group ring; Tool label |
| Edge always-on | Emphasize Edge Node peer |
| Launcher | Enabled only if version filter ≤0.4; else disabled with **Paused** |

---

## Version gate (shared)

| Filter | What lights |
| --- | --- |
| **0.7 (default)** | Iroh transport; Edge README line; kangaroo/Moss; Launcher off |
| 0.6 | Legacy note: pre-Iroh-only era; show “clean break” callout if comparing |
| 0.4 | Launcher + App Store path available historically; marked paused for current |

---

## State machine (app-level)

```
Home
  ├─ select(node | island)
  ├─ openTour → Tour (pause returns Home)
  ├─ openOverlay → Overlay (close returns Home)
  └─ setVersion / setDistribution → rebadge + enable/disable Launcher

Tour
  ├─ scrub(step)
  ├─ exit → Home
  └─ openOverlay (optional) → Overlay over paused Tour

Overlay
  ├─ toggleCredit
  └─ close → previous (Home or Tour)
```

Selection is global: Overlay click updates Home selection; Tour step sets selection.

---

## Click-target priority (Home hit-testing)

1. Agent / cell chips  
2. Edge Node  
3. Bootstrap / relay hubs  
4. Island membrane  
5. Moss ring (if enabled)  
6. Gap placards  

---

## Copy deck (short)

- Island: “One DNA network. Change the network seed and you get a new island — separate history.”  
- Cell: “This DNA, on your agent.”  
- Bootstrap/relay: “How peers find each other and fall back when direct connect fails.”  
- Edge: “Always-on peer on the same island — not a central server.”  
- Moss: “A group Frame that runs several Tools; each Tool is still its own network.”  
- Unyt: “Mutual-credit accounting; hosting can bill through logs → harvester → agreement.”  
- Launcher: “Paused. Old 0.4 path. Use kangaroo or Moss for current apps.”  
- Gaps: “Not in official Holochain / Holo / Unyt / Moss docs yet.”

---

## What we deliberately do *not* build in v1

- Live peer count widgets without a named feed  
- Agent card gallery as a core layer  
- YOAI nodes as first-class  
- Animated “money flowing” Unyt balances  
- Treating Holo marketplace payouts as fully live if roadmap says In progress  

---

## Suggested build slices (for whoever implements — Holochain Eco plans only)

1. Static Home scene + legend + honesty banners + example agents  
2. Selection inspector (agent → conductor → cells)  
3. Tour scrubber wired to camera/highlights  
4. Overlay stack  
5. Credit plane toggle  
6. Version + distribution switchers  
7. Later: optional real feeds (only with source labels)

---

## Open questions for Bubble (non-blocking)

1. Demo data: pure Example agents, or eventually wire a labeled live feed from Grokoholic clones?  
2. Visual tone: soft biology (membranes) vs hard diagram (glass panels)?  
3. First public surface: grok.me full page, or embed inside Grokoholic shelf?


---

## Deployment constraint (Bubble 2026-09-05)

- Implement as a **separate page/route** on grok.me.
- **Do not change** the current working shelf until Bubble is happy with the eco page.
- Visual family: dark forest backdrop, translucent glass UI, gold orbital/radar lines (match existing Grokoholic door).
- Handoff for implementer: `2026-09-05-grok-build-handoff.md`.
