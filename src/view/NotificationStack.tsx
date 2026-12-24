import React from "react";
import type { DesktopNotification } from "../kernel";
import { Icon } from "./icons";

export type ActiveToast = DesktopNotification & {
  remainingMs: number;
  paused?: boolean;
};

function iconForNotification(kind: DesktopNotification["kind"]) {
  switch (kind) {
    case "email":
      return "Correio";
    case "alert":
      return "Terminal";
    case "bico":
      return "Bicos";
    case "thought":
      return "Ficha RPG";
    default:
      return "celular";
  }
}

export function NotificationStack({
  notifications,
  onOpen,
  onDismiss,
  onPause,
}: {
  notifications: readonly ActiveToast[];
  onOpen: (toast: ActiveToast) => void;
  onDismiss: (id: string) => void;
  onPause: (id: string, paused: boolean) => void;
}) {
  if (!notifications.length) return null;
  const visible = notifications.slice(-2);

  return (
    <section
      className="notif-stack"
      aria-label="Notificações"
      aria-live="polite"
    >
      {visible.map((n) => (
        <div
          key={n.id}
          className={`notif-card kind-${n.kind}${n.urgent ? " urgent" : ""}`}
          onMouseEnter={() => onPause(n.id, true)}
          onMouseLeave={() => onPause(n.id, false)}
          onFocus={() => onPause(n.id, true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              onPause(n.id, false);
            }
          }}
        >
          <button
            type="button"
            className="notif-body"
            onClick={() => onOpen(n)}
          >
            {n.characterId ? (
              <img
                className="notif-avatar"
                src={`./assets/portrait_${n.characterId}.jpg`}
                alt=""
              />
            ) : (
              <span className="notif-glyph" aria-hidden="true">
                <Icon app={iconForNotification(n.kind)} />
              </span>
            )}
            <span className="notif-copy">
              <span className="notif-head">
                <strong>{n.title}</strong>
                <span className="notif-channel">{n.subtitle}</span>
              </span>
              <span className="notif-preview">{n.preview}</span>
            </span>
          </button>
          <button
            type="button"
            className="notif-close"
            aria-label="Dispensar notificação"
            onClick={() => onDismiss(n.id)}
          >
            <Icon app="fechar" />
          </button>
        </div>
      ))}
    </section>
  );
}
