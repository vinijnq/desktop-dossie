import React, { useLayoutEffect, useRef } from "react";
import { calm } from "./Frame";
import { Waves } from "./icons";

type DialogProps = {
  title: string;
  // Accessible name, when the title bar shows something more specific.
  label?: string;
  icon?: React.ReactNode;
  // Without it the dialog stays until one of its own commands is chosen.
  close?: () => void;
  className?: string;
  children: React.ReactNode;
};

export function DialogWindow({ title, label = title, icon, close, className = "", children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);

  function drag(e: React.PointerEvent<HTMLElement>) {
    if (e.button !== 0 || (e.target as Element).closest("button")) return;
    e.preventDefault();
    const node = ref.current!;
    const handle = e.currentTarget;
    const box = node.getBoundingClientRect();
    const [x, y] = [node.offsetLeft - box.left, node.offsetTop - box.top];
    handle.setPointerCapture(e.pointerId);
    handle.onpointermove = (ev) => {
      const left = Math.max(80 - box.width, Math.min(box.left + ev.clientX - e.clientX, innerWidth - 80));
      const top = Math.max(0, Math.min(box.top + ev.clientY - e.clientY, innerHeight - 40));
      Object.assign(node.style, { margin: "0", left: left + x + "px", top: top + y + "px" });
    };
    handle.onpointerup = handle.onpointercancel = () => {
      handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
    };
  }

  return (
    <dialog
      ref={ref}
      className={"dialog-window " + className}
      aria-label={label}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key !== "Escape") return;
        e.preventDefault();
        close?.();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close?.();
      }}
      onPointerDown={(e) => {
        // A modal window answers clicks outside it by flashing its frame.
        if (e.target !== e.currentTarget || calm()) return;
        e.currentTarget.animate(
          [{ outlineColor: "var(--accent)" }, { outlineColor: "transparent" }],
          { duration: 110, iterations: 3 },
        );
      }}
    >
      <div className="dialog-frame">
        <div className="title" onPointerDown={drag}>
          {icon && <span className="dialog-icon" aria-hidden="true">{icon}</span>}
          <span className="title-text">{title}</span>
          {close && (
            <div className="controls">
              <button type="button" className="close" aria-label="Fechar" onClick={close}>
                <svg width="10" height="10" viewBox="0 0 10 10">
                  <path d="M.5 .5l9 9M9.5 .5l-9 9" stroke="currentColor" />
                </svg>
              </button>
            </div>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}

export type Question = { title: string; text: string; confirm: string; run: () => void };

export function MessageBox({ question, close }: { question: Question; close: () => void }) {
  return (
    <DialogWindow title={question.title} close={close} className="message-box">
      <div className="message-body">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <path d="M17 3 32 30H2Z" fill="#e3a53c" stroke="#7d5512" strokeLinejoin="round" />
          <path d="M17 12v9m0 3v2.5" stroke="#3b2708" strokeWidth="3" />
        </svg>
        <p>{question.text}</p>
      </div>
      <footer className="dialog-foot">
        <button
          type="button"
          className="btn-danger"
          onClick={() => {
            close();
            question.run();
          }}
        >
          {question.confirm}
        </button>
        <button type="button" className="btn-ghost" autoFocus onClick={close}>
          Cancelar
        </button>
      </footer>
    </DialogWindow>
  );
}

export function AboutDialog({ close }: { close: () => void }) {
  return (
    <DialogWindow title="Sobre o BrumaOS" close={close} className="about-dialog">
      <div className="about-body">
        <span className="about-mark"><Waves /></span>
        <div>
          <h2>BrumaOS</h2>
          <p>Versão 4.18.2-lts</p>
          <p>Estação da Sala 304, Santa Bruma.</p>
          <p className="muted-note">Desktop Dossiê: Operação Tabela Zero.</p>
        </div>
      </div>
      <footer className="dialog-foot">
        <button type="button" className="btn-accent" autoFocus onClick={close}>OK</button>
      </footer>
    </DialogWindow>
  );
}

const shortcuts: [string, [string, string][]][] = [
  ["Estação", [
    ["Alt+B", "Abrir o menu iniciar"],
    ["Alt+1 a Alt+0", "Abrir o aplicativo dessa posição na barra"],
    ["Alt+J", "Alternar entre janelas"],
    ["Alt+F", "Mostrar o Fluxo Mental"],
    ["Ctrl+S", "Salvar a partida"],
  ]],
  ["Janela", [
    ["Alt+Enter", "Maximizar ou restaurar"],
    ["Alt+[ e Alt+]", "Encaixar na metade esquerda ou direita"],
    ["Alt+setas", "Mover"],
    ["Alt+Shift+setas", "Redimensionar"],
    ["Alt+M", "Minimizar"],
    ["Alt+Q", "Fechar"],
    ["F10", "Ir para a barra de menus"],
    ["Ctrl+F", "Buscar"],
  ]],
];

export function ShortcutsDialog({ close }: { close: () => void }) {
  return (
    <DialogWindow title="Atalhos do teclado" close={close} className="shortcuts-dialog">
      <div className="shortcuts-body">
        {shortcuts.map(([group, rows]) => (
          <section key={group}>
            <h3>{group}</h3>
            <dl>
              {rows.map(([keys, what]) => (
                <div key={keys}>
                  <dt>{keys}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <footer className="dialog-foot">
        <button type="button" className="btn-accent" autoFocus onClick={close}>OK</button>
      </footer>
    </DialogWindow>
  );
}
