# Holochain Eco — Layer Model (source-backed)

Date: **2026-09-05**. Companion to `2026-09-05-primary-pass.md`.  
Rule: accurate names from docs; explicit unknowns; no fabricated metrics.

---

## Top-level layers (named)

Use these names in the living map (prefer official terms over informal synonyms).

1. **Peers / Agents** — participants identified by agent keys; devices run conductors.
2. **Conductor runtime** — Holochain conductor + Lair keystore on a device (user laptop, Moss, kangaroo bundle, or Edge Node).
3. **DNA networks (cells)** — each DNA (+ optional **network seed** / properties) defines an isolated DHT/network; a **cell** = DNA bound to an agent ID.
4. **hApps / Tools** — packaged application bundles (`.happ` / `.webhapp`); in Moss/Weave also called **Tools** inside a **group**.
5. **Discovery & transport** — **Kitsune2** bootstrap/relay services + **Iroh/QUIC** peer connections (`bootstrap_url`, `relay_url`).
6. **Group / Weave Frame** — **Moss** (Frame for **The Weave**): composes Tools for a group; each group/Tool network is separate.
7. **Hosting / always-on ops** — **Holo Edge Node**, **HolOS / Holo Node OS**, **Holo Node Manager**, optional Wind Tunnel mode; HoloPort as target hardware.
8. **Credit / accounting** — **Unyt** alliances, smart agreements, Base/Service units; Holo Hosting Unyt configuration; log-sender → collector → harvester pipeline.
9. **Distribution shells** — standalone **kangaroo** apps; **Moss** Tool installs; (legacy) **Launcher + App Store** — **paused**.

### Names to avoid or qualify

| Informal / requested | Accurate substitute | Notes |
| --- | --- | --- |
| “Rooms” | DNA network / **network seed** clone / Moss **group** | “Room” is not a Holochain core term |
| “Seeds” alone | **Network seed** (DNA modifier) | Also: BIP39 seed phrases appear in Node Manager recovery — different concept |
| “Agent cards” | *(none confirmed)* | **Unknown / unverified** in Holochain/Holo/Unyt/Moss primary docs |
| YOAI | *(none)* | **Little public info** |

---

## Honest dependency relationships

```
[Client UI]
    │ WebSocket RPC / signals
    ▼
[Conductor + Lair] ──────────────────────────────┐
    │ hosts                                      │
    ▼                                            │
[hApp] ──roles──► [Cell = DNA + AgentID]         │
                      │                          │
                      │ gossip / DHT ops         │
                      ▼                          │
              [DNA peer network] ◄── same DNA + seed
                      │
                      │ needs discovery/relay
                      ▼
         [kitsune2-bootstrap-srv]
              bootstrap_url + relay_url
                      │
                      ▼
              [Iroh / QUIC transport]
                 direct or relayed

Optional hosting path:
[HoloPort / PC] → [HolOS] → [Node Manager] → [Edge Node container]
      → installs same hApp DNAs as always-on peer
      → [log-sender] → [log-collector] → [harvester] → [Unyt agreements]

Optional groupware path:
[Moss Frame] → installs Weave [Tools] (= hApps) into a [group]
      → each Tool DNA = its own network
      → Unyt may be one Tool among many

Legacy path (paused):
[Launcher] → App Store DHT + multi-hApp conductor  (0.4-era; not maintained for 0.5+)
```

### Depends-on summary

| Layer | Depends on | Does not require |
| --- | --- | --- |
| Cell / DNA network | Conductor, agent key, DNA wasm, shared bootstrap/relay among peers | Holo Host, Unyt, Moss |
| hApp | ≥1 DNA (+ optional UI) | Moss or Launcher |
| Moss Tool | Holochain runtime inside Moss + Weave Tool APIs | Holo Edge Node |
| Edge Node | Holochain conductor image, host OS/container runtime | Unyt (optional economics) |
| Unyt billing for hosts | Edge Node logs + collector + harvester + Unyt hApp | Moss |
| Iroh connectivity | Bootstrap/relay infrastructure for public internet | Central app server |
| Launcher App Store | Large DHT + maintained Launcher | — **paused**; not a current dependency for new 0.7 apps |

---

## Canonical links per major piece

| Piece | Canonical link(s) |
| --- | --- |
| Holochain concepts | https://developer.holochain.org/concepts/2_application_architecture/ |
| Glossary | https://developer.holochain.org/resources/glossary |
| Compatibility 0.7 | https://developer.holochain.org/resources/compatibility/holochain-0.7/ |
| Upgrade 0.7 | https://developer.holochain.org/resources/upgrade/upgrade-holochain-0.7/ |
| Network infrastructure | https://developer.holochain.org/resources/howtos/running-network-infrastructure/ |
| Packaging / runtimes | https://developer.holochain.org/get-started/4-packaging-and-distribution |
| Kitsune2 bootstrap crate/repo | https://github.com/holochain/kitsune2 |
| Core repo | https://github.com/holochain/holochain |
| Holo roadmap | https://holo.host/product/roadmap/ |
| Edge Node | https://github.com/Holo-Host/edgenode |
| Node Manager | https://github.com/Holo-Host/node-manager |
| Holo Node ISO | https://github.com/Holo-Host/holo-node-iso |
| Unyt docs | https://unyt.co/docs/ |
| Unyt ↔ Edge billing narrative | https://unyt.co/blog/elegant-billing-for-the-machine-economy/ |
| Moss | https://github.com/lightningrodlabs/moss · https://moss.social · https://theweave.social |
| Weave Tool DIY | https://dev.theweave.social/build/overview.html |
| LRL projects | https://lightningrodlabs.org/ |
| Launcher (paused) | https://github.com/holochain/launcher/ · https://github.com/holochain/holochain/issues/5546 |
| Kangaroo (current standalone) | https://github.com/holochain/kangaroo-electron |

---

## Unknown / unverified callouts

1. **YOAI** — no public Holochain-eco docs found (2026-09-05). Keep as labeled gap on any map.
2. **Agent cards** — not documented as a Holochain/Holo/Unyt/Moss layer; do not draw as a core layer until a primary source appears.
3. **“Rooms”** — map to DNA / network-seed clones or Moss groups; do not invent a Rooms API.
4. **Whether full Holo hosting marketplace + live HoloFuel host payouts are production-complete** — roadmap shows related items **In progress**; Edge Node + Unyt integration pieces are marked **Shipped**. Distinguish carefully.
5. **Moss ↔ Holochain version matrix** — release-dependent; verify per Moss release tag.
6. **Operating-a-hApp** docs may lag transport wording (WebRTC vs Iroh); trust 0.7 upgrade + network howto for 0.7.
7. Third-party “agent card” code outside official orgs is out of scope unless Bubble explicitly ties it in.

---

## Notes for a DYNAMIC interactive ecosystem flow (living map)

Ground edges in real relationships only:

1. **Zoom 0 — Identity:** Agent key ↔ Conductor ↔ Cells. Clicking an agent shows cells (DNA hash + role), not “accounts on a server.”
2. **Zoom 1 — Network membrane:** One node per **DNA hash (+ network seed)**. Edges = gossip/DHT membership. Changing seed = **new island** (clone).
3. **Zoom 2 — App composition:** hApp as a bundle of DNA roles; Moss Frame as a meta-node that *hosts multiple Tool networks* for one social group.
4. **Zoom 3 — Transport:** Dashed edges from all cells in a DNA to shared **bootstrap** and **relay** endpoints; solid edges peer↔peer when Iroh direct; alternate style when relayed.
5. **Zoom 4 — Hosting:** Edge Node as always-on peer on the same DNA island; HolOS/Node Manager as provision path (hardware → OS → container → conductor).
6. **Zoom 5 — Credit:** Separate plane for Unyt alliance apps; arrows: Edge Node → log-sender → collector → harvester → Smart Agreement / RAVE → payor/payee agents. Do not animate fake balances.
7. **Distribution switcher:** Toggle “how users get the app”: Kangaroo standalone | Moss Tool | Edge always-on | Legacy Launcher (badge: paused).
8. **Version gate:** Filter graph by Holochain series (0.4 / 0.5 / 0.6 / 0.7). Launcher only lights under 0.4; Edge Node README currently cites 0.7.0 conductor.
9. **Status badges from sources:** Shipped / In progress / Paused / Unknown — never invent “N peers online.”
10. **Living refresh hooks:** re-fetch compatibility table, Holo roadmap labels, Moss releases, Unyt docs version line — treat URLs above as the refresh set.

Suggested default narrative path for demos:

`Agent installs Tool (Moss or kangaroo) → Cell joins DNA network via bootstrap/relay → Optional Edge Node keeps DHT warm → Optional Unyt logs/invoices for hosting work`

