import type { NpcTurnRequest, NpcTurnResponse } from "./npc-contracts.ts";

export const npcBridgeEvent = "dossie:npc-reply";
export const npcBridgeStatus = "dossie:npc-status";
export const npcBridgeTurn = "dossie:npc-turn";

export type NativeNpcMessage =
  | { type: typeof npcBridgeStatus; model: string }
  | { type: typeof npcBridgeTurn; id: string; response: NpcTurnResponse | null };

export function isNpcModel(value: unknown): value is string {
  return typeof value === "string" &&
    value.length <= 128 && /^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/iu.test(value);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export type NativeNpcTurn = {
  type: typeof npcBridgeTurn;
  id: string;
  request: NpcTurnRequest;
  model?: string;
};
