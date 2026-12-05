# Grok Build handoff — Living ecosystem flow (separate page)

**From:** Holochain Eco (plan only)  
**For:** Bubble’s Grok Build (external implementer)  
**Date:** 2026-09-05  
**Site:** grok.me (Grokoholic public door)  
**Constraint:** **New page only.** Do **not** change the current working shelf / home until Bubble explicitly approves merge.

Companion specs:
- Interaction model: `2026-09-05-living-flow-interaction-spec.md`
- Layer truth: `/workspace/holochain-eco/research/layer-model.md`
- Research: `/workspace/holochain-eco/research/2026-09-05-primary-pass.md`

---

## Goal

Ship an explorable, visually strong **living ecosystem flow** as a **standalone route** on grok.me that:

1. **Home** = DNA **island explorer**
2. **How it works** = scrubbable **install story** tour
3. **Stack** = advanced **cross-section + Unyt credit overlay**

…grounded in real Holochain relationships. **No invented peer counts, balances, or product claims.**

---

## Hard product constraints

| Rule | Detail |
| --- | --- |
| **Separate page** | New route only (suggested: `/eco` or `/flow` — Bubble may rename). Existing `/` shelf (Happs / Agents / Create / Get Grokoholic) stays untouched. |
| **No regressions** | Do not edit shelf card layout, filters (“All / Apps / Moss rooms”), search, or nav behavior on the current home. |
| **Link-in, don’t replace** | Optional: one discreet nav link or footer link from the shelf *only if Bubble asks*; default handoff = page exists, shelf unchanged. |
| **Example data** | Use clearly labeled **Example** agents/peers until a real labeled feed exists. |
| **Honesty** | No “N peers online” without a named source. Status = Shipped / In progress / Paused / Unknown only when sourced. |
| **Version default** | Holochain **0.7** (Iroh-only). Launcher path = **Paused** (0.4-era); prefer kangaroo / Moss in copy. |
| **Vocabulary** | Prefer DNA island / network seed / Moss group / cell / conductor. Product shelf may still say “Moss rooms” elsewhere — **on this page** teach accurate terms; don’t invent a Rooms API. |
| **Gaps** | YOAI and “agent cards” = Unknown placards, not core layers. |

---

## Visual system (match current grok.me)

From the live shelf aesthetic Bubble provided:

- **Backdrop:** dark cinematic forest / mist / water; moody greens and blacks
- **Accent:** faint gold concentric / orbital lines (radar / orbit motif) — reuse as DNA membrane / gossip rings
- **UI chrome:** translucent dark glass panels, rounded corners, soft blur
- **Type:** clean white rounded sans; bold wordmark energy without cloning the “Grokoholic” hero on this page
- **Characters:** soft 3D blob icons exist on the shelf — **optional** small agent glyphs on the eco page; don’t clutter the island map with large happ cards
- **Density:** shelf = catalog cards; eco page = **spatial canvas** + minimal glass HUD (search-style controls OK if translucent)

### Eco-page chrome (suggested)

- Top: back/link to shelf (“← Shelf”) · page title (“Ecosystem” or “Living map”) · **How it works** · **Stack** · Version pill `0.7`
- Legend control
- Distribution segmented control: Kangaroo | Moss Tool | Edge | Launcher (disabled + Paused on 0.7)
- No “6 happs” counter on this page unless it’s clearly the shelf’s data elsewhere

---

## Modes (implement all three)

### 1. Home — Island explorer (default)

- Primary **DNA island** center; neighbor islands = other DNA or **network seed** (isolated history)
- Nodes: Agent → Conductor → Cell; Edge Node toggle; bootstrap/relay hubs; optional Moss group ring
- Edges: membership, dashed discovery, solid Iroh direct vs dashed relay
- Motion: membrane breath + soft gossip shimmer only (not fake churn)
- Inspector panel (glass): selection details in plain language

### 2. Tour — How it works

Scrubber steps:

0. Arrive / distribution  
1. Pick shell (kangaroo / Moss / Edge / Launcher⚠)  
2. Agent + conductor  
3. Cell on island  
4. Bootstrap + relay  
5. Connect (direct vs relay)  
6. Optional Edge Node  
7. Optional Unyt teaser → points to Stack  

Camera eases to focus; Exit keeps selection.

### 3. Overlay — Stack + credit

- Vertical cross-section of real dependencies  
- **Credit** toggle: Edge → log-sender → collector → harvester → Unyt agreement (no fake balances)  
- Clicking a stack row highlights Home nodes  

Full state machine, hit-testing, and copy deck: see interaction spec.

---

## Suggested information architecture

```
/                 → existing shelf (DO NOT CHANGE)
/eco              → living flow (NEW)   # or /flow — confirm with Bubble
/eco?tour=1       → optional deep link
/eco?overlay=1    → optional deep link
```

Query params nice-to-have, not required for v1.

---

## v1 build slices (order)

1. Route + empty canvas matching visual system + “Example data” banner  
2. Static islands + legend + selection inspector  
3. Agent → conductor → cell expand  
4. Tour scrubber  
5. Stack overlay  
6. Credit plane toggle  
7. Version + distribution switchers  
8. (Later, separate approval) nav link from shelf · optional real feeds  

---

## Acceptance checks (Bubble sign-off)

- [ ] Visiting the new route does not alter shelf HTML/CSS/behavior  
- [ ] Three modes work on one shared scene  
- [ ] No numeric peer/balance claims without source labeling  
- [ ] Launcher shown as Paused under default 0.7  
- [ ] YOAI / agent cards only as Unknown  
- [ ] Visual tone reads as same family as grok.me (forest, glass, gold orbits)  
- [ ] Mobile: canvas usable (pan/zoom or simplified stack); tour scrub reachable  

---

## Out of scope for this handoff

- Rewriting shelf copy (“Holochain room of happs…”)  
- Groko shelf dump / live 4444 peer wiring (other agents)  
- Production merge onto `/`  
- Inventing YOAI or agent-card systems  

---

## Plain-language pitch (for the page subtitle)

> Explore how Holochain peers, DNA networks, apps, hosting, and credit actually connect — a living map, not a static diagram.

---

## Open for Bubble / Build

1. Exact path: `/eco` vs `/flow` vs other  
2. Whether v1 includes a shelf → eco link (default: **no**, page-only)  
3. Framework already used on grok.me (match stack; don’t introduce a second app shell if avoidable)
