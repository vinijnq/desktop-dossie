import { characterMap, devicesCatalog } from "../case/characters.ts";
import { phases } from "../case/types.ts";
import type { NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  isNpcModel, isRecord, npcBridgeEvent, npcBridgeStatus, npcBridgeTurn,
  type NativeNpcMessage,
} from "../ai/npc-bridge-contract.ts";

const devices = new Set(devicesCatalog.map(({ id }) => id));
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

// Only the free-text message shape crosses from the sandboxed view. Structured
// dialogue checks run in the local game engine and never cross this bridge.
function readTurn(raw: unknown): NpcTurnRequest | null {
  if (!isRecord(raw) ||
    typeof raw.characterId !== "string" || !Object.hasOwn(characterMap, raw.characterId) ||
    !devices.has(raw.deviceId as NpcTurnRequest["deviceId"]) ||
    !phases.includes(raw.phase as NpcTurnRequest["phase"]) ||
    !integer(raw.day, 1, 7) ||
    !integer(raw.trust, 0, 100) || !integer(raw.suspicion, 0, 100) || !integer(raw.fear, 0, 100) ||
    typeof raw.playerMessage !== "string" || !raw.playerMessage.trim() ||
    (raw.spoofedSender !== undefined && typeof raw.spoofedSender !== "string") ||
    !Array.isArray(raw.attachedClues) || !Array.isArray(raw.history)
  ) return null;

  const attachedClues: string[] = [];
  for (const clue of raw.attachedClues.slice(-120)) {
    if (typeof clue !== "string" || !/^[a-z0-9_-]{1,96}$/iu.test(clue)) return null;
    attachedClues.push(clue);
  }
  const history: { from: string; text: string }[] = [];
  for (const entry of raw.history.slice(-6)) {
    if (!isRecord(entry) || typeof entry.text !== "string" ||
      (entry.from !== "player" && entry.from !== "npc" && entry.from !== "lia_past")) return null;
    history.push({ from: entry.from, text: entry.text.slice(0, 600) });
  }

  return {
    characterId: raw.characterId as NpcTurnRequest["characterId"],
    deviceId: raw.deviceId as NpcTurnRequest["deviceId"],
    phase: raw.phase as NpcTurnRequest["phase"],
    day: raw.day,
    trust: raw.trust,
    suspicion: raw.suspicion,
    fear: raw.fear,
    playerMessage: raw.playerMessage.slice(0, 600),
    spoofedSender: raw.spoofedSender?.slice(0, 120),
    attachedClues,
    history,
  };
}

type Respond = (request: NpcTurnRequest, model?: string) => Promise<NpcTurnResponse>;

// This is not a general RPC endpoint. It accepts a single validated turn at a
// time from the bundled view; no credentials, file reads or other host actions.
export function createNpcHostListener(
  model: string,
  respond: Respond,
  deliver: (message: NativeNpcMessage) => void,
) {
  let busy = false;

  return async (event: unknown) => {
    if (!isRecord(event) || !isRecord(event.data) || !isRecord(event.data.detail)) return;
    const data = event.data.detail;
    if (data.type === npcBridgeStatus) {
      deliver({ type: npcBridgeStatus, model });
      return;
    }
    if (data.type !== npcBridgeTurn || typeof data.id !== "string" ||
      !/^[a-z0-9-]{1,64}$/i.test(data.id)) return;

    const id = data.id;
    const request = readTurn(data.request);
    if (busy || !request || (data.model !== undefined && !isNpcModel(data.model))) {
      deliver({ type: npcBridgeTurn, id, response: null });
      return;
    }

    busy = true;
    let response: NpcTurnResponse | null = null;
    try {
      response = await respond(request, data.model);
    } catch {
      // The renderer will use the offline engine when native transport or SDK fails.
    } finally {
      busy = false;
    }
    deliver({ type: npcBridgeTurn, id, response });
  };
}

export function npcEventScript(message: NativeNpcMessage): string {
  // Serialize the payload as data inside a quoted JS literal, never as source.
  const jsonString = JSON.stringify(JSON.stringify(message));
  return `window.dispatchEvent(new CustomEvent(${JSON.stringify(npcBridgeEvent)}, { detail: JSON.parse(${jsonString}) }));`;
}
