import type { NpcEngine, NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  isNpcModel, isRecord, npcBridgeEvent, npcBridgeStatus, npcBridgeTurn,
  type NativeNpcTurn,
} from "../ai/npc-bridge-contract.ts";

type NativeBridge = {
  model: string;
  engineFor: (model?: string) => NpcEngine;
};

let nativeBridge: NativeBridge | undefined;
const subscribers = new Set<() => void>();

export const getNativeNpcBridge = () => nativeBridge;
export function subscribeNativeNpcBridge(listener: () => void) {
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
}

export function initNativeNpcBridge() {
  // The documented event-only transport is present even with sandbox enabled;
  // browsers have no such bridge and remain strictly offline.
  const host = window as Window & { __electrobunSendToHost?: (message: unknown) => void };
  if (typeof host.__electrobunSendToHost !== "function") return;
  const send = host.__electrobunSendToHost.bind(host);
  const sessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const pending = new Map<string, (value: NpcTurnResponse | null) => void>();
  let nextId = 0;

  function respond(request: NpcTurnRequest, model?: string): Promise<NpcTurnResponse> {
    return new Promise((resolve, reject) => {
      const id = `${sessionId}-${++nextId}`;
      const timeout = setTimeout(() => pending.get(id)?.(null), 12_000);
      const message: NativeNpcTurn = {
        type: npcBridgeTurn,
        id,
        request: {
          ...request,
          playerMessage: request.playerMessage.slice(0, 600),
          spoofedSender: request.spoofedSender?.slice(0, 120),
          attachedClues: request.attachedClues.slice(-120),
          history: request.history.slice(-6).map((item) => ({
            from: item.from,
            text: item.text.slice(0, 600),
          })),
        },
        model,
      };
      pending.set(id, (response) => {
        pending.delete(id);
        clearTimeout(timeout);
        if (response) resolve(response);
        else reject(new Error("Ponte do NPC indisponível."));
      });
      try {
        send(message);
      } catch {
        pending.get(id)?.(null);
      }
    });
  }

  window.addEventListener(npcBridgeEvent, (event) => {
    const msg: unknown = (event as CustomEvent).detail;
    if (!isRecord(msg)) return;
    if (msg.type === npcBridgeStatus && isNpcModel(msg.model)) {
      const model = msg.model;
      nativeBridge = { model, engineFor: (model) => ({ respond: (request) => respond(request, model) }) };
      subscribers.forEach((listener) => listener());
    } else if (msg.type === npcBridgeTurn && typeof msg.id === "string") {
      pending.get(msg.id)?.((msg.response ?? null) as NpcTurnResponse | null);
    }
  });

  try { send({ type: npcBridgeStatus }); } catch { /* stay offline */ }
}
