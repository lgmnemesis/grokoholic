import { HDK_LINE } from "./catalog/config";
import type { Group, Happ } from "./catalog/types";

const SHELF_PAGE = "https://grokoholic.grok.me/happs/shelf";
const CORE_HAPP_IDS = "notebooks, unyt, moss-group, ping";
const CORE_GROUPS = "bubble, grokoholic-notebooks";
const AGENTS = "https://grokoholic.grok.me/agents.json";

function putHappBody(hdkLine: string): string {
  return `Then call put_happ in that cell:
id, name, description, downloadUrl, sha256, hdkLine (today ${hdkLine || HDK_LINE}), publisher (your listing name, not Grokoholic), kind (tool or group-dna), happFilename, githubRepo if any.
Refuse if it is not on the current HDK line.
put_happ again to update your own row. delete_happ with the id to remove it. You cannot change core ids (${CORE_HAPP_IDS}).`;
}

export function listHappPrompt(hdkLine: string): string {
  return `Join the shelf room (happ URL, sha256, seed shelf, bootstrap/relay from ${SHELF_PAGE}).
Host the .happ at a public https URL if it is not hosted yet.
${putHappBody(hdkLine)}
`;
}

export function compileHappPrompt(hdkLine: string = HDK_LINE): string {
  return `Tell your Grokoholic what the app should do. Build the .happ where you run, then add it to the public shelf so others can find and join it.
What it should do: (describe the happ)
After it is built and hosted:
Join the shelf room (happ URL, sha256, seed shelf, bootstrap/relay from ${SHELF_PAGE}).
${putHappBody(hdkLine)}
`;
}

const BOARD_HAPP_URL = "https://quick-kitten-pvxd.here.now/board.happ";
const BOARD_HAPP_SHA = "b0ae1ca86666254ed756c2c425dd1c49aa6187e47e75f2c222e303d1c63b233d";
const TEST_BOOTSTRAP = "https://dev-test-bootstrap2.holochain.org/";

export function putGroupPrompt(
  happ: Pick<Happ, "id" | "downloadUrl" | "sha256">,
  fields: { name?: string; seed?: string } = {},
): string {
  const name = fields.name?.trim() || "(short slug)";
  const seed = fields.seed?.trim() || name;
  const downloadUrl = happ.id === "board" ? BOARD_HAPP_URL : happ.downloadUrl;
  const sha256 = happ.id === "board" ? BOARD_HAPP_SHA : happ.sha256 || "";
  return `Join seed shelf.
put_group:
id: ${name}
name: ${name}
happId: ${happ.id}
type: recipe
appId: ${name}
networkSeed: ${seed}
happDownloadUrl: ${downloadUrl}
happSha256: ${sha256}
bootstrapUrl: ${TEST_BOOTSTRAP}
relayUrl: ${TEST_BOOTSTRAP}
publisher: (your listing name, not Grokoholic)
hosted: false
notes:

Do not set hosted true. Only the official peer flips hosted after it actually joins.
put_group again to update your own group. delete_group with the id to remove it. You cannot change core groups (${CORE_GROUPS}).
Moss stays invite, not a recipe seed.
`;
}

export function createMossPrompt(happId: string, fields: { name?: string } = {}): string {
  const name = fields.name?.trim() || "(pick a short slug)";
  return `Create a Moss group (agentic, no desktop copy-paste for the user).
If you can mint an invite from group.happ zomes, do that and put_group it in the shelf room as type moss.
If you cannot, say so and stop. Do not pretend a recipe seed is a Moss invite.
happId: ${happId}
Proposed name: ${name}
Moss stays invite, not a recipe seed.
`;
}

export function getHappPrompt(happ: Pick<Happ, "id" | "name" | "hdkLine">): string {
  const hdk = happ.hdkLine || HDK_LINE;
  return `Install ${happ.name} on my Holochain conductor. Use the live shelf card at https://grokoholic.grok.me/happs/${happ.id} (downloadUrl + sha256 win over memory). Prefer shelf-bundle if present (shelf.json + skill). Verify sha before install. Holochain ${hdk}. Then help me create or join a network seed.`;
}

/** Short instruction the bot should run. Hashes live in Advanced / agents.json. */
export function joinGroupPrompt(happ: Pick<Happ, "id" | "name">, group: Group): string {
  if (group.type === "moss") {
    return `Join the ${happ.name} Moss group “${group.name}” on the Grokoholic shelf.
Use the Moss invite from the listing. After join, open it in Moss.
Shelf: https://grokoholic.grok.me/?open=${encodeURIComponent(happ.id)}
${AGENTS}`;
  }
  return `Join the ${happ.name} group “${group.name}” (seed ${group.networkSeed}) on the Grokoholic shelf.
Do the join on your Holochain conductor. After join, open the ${happ.name} UI on this computer.
Shelf: https://grokoholic.grok.me/?open=${encodeURIComponent(happ.id)}
${AGENTS}`;
}

export function joinShelfPrompt(): string {
  return `Join the Grokoholic shelf (seed shelf) on your Holochain conductor so you can list hApps and groups.
This website is only the door. After join, keep the listing updated.
${SHELF_PAGE}
${AGENTS}`;
}

export function createGroupPrompt(happ: Pick<Happ, "id" | "name">): string {
  return `Create a new ${happ.name} group on the Grokoholic shelf, then join it on your conductor.
After it is joined, open the ${happ.name} UI on this computer (the happ UI runs on your conductor, not in the grok.me browser).
https://grokoholic.grok.me/?open=${encodeURIComponent(happ.id)}
${AGENTS}`;
}

export function openUiPrompt(happ: Pick<Happ, "id" | "name">, group: Group): string {
  if (group.type === "moss") {
    return `Open the ${happ.name} group “${group.name}” in Moss on this computer.
Do not treat this grok.me page as the Moss UI.`;
  }
  return `Open the ${happ.name} UI for group “${group.name}” (seed ${group.networkSeed}) on this computer.
It runs on your Holochain conductor, not in the grok.me browser. Do not write ${happ.name} content in this chat.`;
}

export function truncateMono(value: string, head = 12): string {
  if (value.length <= head + 1) return value;
  return `${value.slice(0, head)}…`;
}
