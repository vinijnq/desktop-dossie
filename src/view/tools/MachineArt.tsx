import React from "react";
import type { ServerId } from "../../kernel";

// Every host in Santa Bruma is somewhere. Draw the place, not a generic box.
const machines: Record<ServerId, React.ReactNode> = {
  "estacao-local": (
    <>
      <path fill="#c9d3d6" d="M8 10h38v30H8z" />
      <path fill="#12303d" d="M12 14h30v21H12z" />
      <path stroke="#7fdcc4" strokeWidth="2.4" d="m17 20 5 4-5 4m9 0h8" />
      <path fill="#a9b7bb" d="M21 40h12l3 7H18z" />
      <path fill="#dfe6e7" d="M5 47h42l4 8H2z" />
      <path stroke="#8a989c" d="M10 51h32" />
      <path fill="#e8b54d" d="M50 15h9l3 9H47z" />
      <path strokeWidth="2.4" d="M54.5 24v24m-4 0h8" />
    </>
  ),
  "chuva-node.sb": (
    <>
      <path fill="#cf6a4d" d="M5 24Q9 6 32 5q23 1 27 19-6-5-13.5 0Q39 19 32 24q-7-5-13.5 0Q11 19 5 24Z" />
      <path strokeWidth="2.6" d="M32 5V2m0 22v8" />
      <path fill="#d9c18f" d="M12 32h40v11H12zm0 11h40v11H12z" />
      <path fill="#f5ecd2" d="M27 35h10v5H27zm0 11h10v5H27z" />
      <path stroke="#4f93b5" strokeWidth="2.4" d="M8 33l-2 5m52-5-2 5M7 46l-2 5m54-5-2 5" />
      <path d="M16 54v5m32-5v5" />
    </>
  ),
  "term-mares.sb": (
    <>
      <path fill="#cfdadd" d="M9 8h22v48H9z" />
      <path fill="#15394a" d="M13 13h14v11H13z" />
      <path stroke="#8edbe8" strokeWidth="2" d="M15 19q2-3 5 0t5 0" />
      <path fill="#d9534a" d="M14 29h12v5H14z" />
      <path fill="#8b9da3" d="M13 39h14v12H13z" />
      <path fill="#e8b54d" d="M31 27h24v5H31zM31 34l19 15-3 4-16-13z" />
      <circle cx="33" cy="32" r="5" fill="#6f858c" />
      <path strokeWidth="2.4" d="M5 57h54" />
    </>
  ),
  "farol-tx.sb": (
    <>
      <path fill="#f4d98a" stroke="none" opacity=".75" d="M37 14 62 5v20zM27 14 2 5v20z" />
      <path fill="#d9534a" d="M24 10 32 4l8 6z" />
      <path fill="#f8e7ae" d="M26 10h12v9H26z" />
      <path fill="#eef2f1" d="M25 21h14l4 31H21z" />
      <path fill="#d9534a" d="m24 28 16 .1 1 7.500H23zm-1.6 15h19.300L43 52H21z" />
      <path strokeWidth="2.4" d="M22 20h20" />
      <path fill="#7d8d92" d="M12 58q4-7 11-6h18q8-1 11 6z" />
    </>
  ),
  "mail.jornaldavolta.sb": (
    <>
      <path fill="#dcd6c6" d="M12 5h34v40H12z" />
      <path fill="#33454d" stroke="none" d="M17 10h24v5H17z" />
      <path stroke="#8a8778" d="M17 20h10m-10 4h10m-10 4h10" />
      <path fill="#8fa3a9" d="M31 20h10v9H31z" />
      <path fill="#f3f1e8" d="M6 29h52v28H6z" />
      <path fill="#d9d4c5" d="m6 29 26 17 26-17" />
      <path d="m6 57 19-16m33 16L39 41" />
    </>
  ),
  "srv-jan-stage.sb": (
    <>
      <path fill="#aebdc2" d="M10 5h44v53H10z" />
      <path fill="#2b4958" d="M15 10h34v10H15zm0 14h34v10H15z" />
      <path stroke="#7fdcc4" strokeWidth="2.4" d="M20 15h3m4 0h3" />
      <path stroke="#efc05c" strokeWidth="2.4" d="M20 29h3m4 0h3" />
      <path stroke="#87a0aa" strokeWidth="2" d="M38 13.500h7m-7 3h7m-7 11h7m-7 3h7" />
      <path fill="#e8b54d" d="M15 39h34v14H15z" />
      <path strokeWidth="3" d="m20 53 9-14m3 14 9-14" />
    </>
  ),
  "srv-saude-sync.sb": (
    <>
      <path fill="#e9eeed" d="M9 20 32 6l23 14v37H9z" />
      <path fill="#4c9d86" d="M7 20 32 4l25 16-3 4L32 10 10 24z" />
      <path fill="#d9534a" d="M28.5 21h7v6h6v7h-6v6h-7v-6h-6v-7h6z" />
      <path fill="#315361" d="M26 46h12v11H26z" />
      <path fill="#9ec7d1" d="M14 43h7v7h-7zm29 0h7v7h-7z" />
    </>
  ),
  "srv-draga-09.sb": (
    <>
      <path fill="#e8b54d" d="M24 27 45 6l5 4-19 22z" />
      <path strokeWidth="2.4" d="M48 9v15" />
      <path fill="#8b9da3" d="m43 24 10 .1-2 8h-6z" />
      <path fill="#e5e9e6" d="M9 23h16v17H9z" />
      <path fill="#295063" d="M12 27h10v5H12z" />
      <path fill="#b8493f" d="M3 40h58l-7 14H10z" />
      <path stroke="#4f93b5" strokeWidth="2.6" d="M3 57q5-4 10 0t10 0 10 0 10 0 10 0 8 0" />
    </>
  ),
  "srv-clara-ops.sb": (
    <>
      <path fill="#7a8b93" d="M7 7h50v46H7z" />
      <path fill="#a9b7bc" d="M12 12h40v36H12z" />
      <circle cx="30" cy="30" r="11" fill="#d5dcdd" />
      <circle cx="30" cy="30" r="3.5" fill="#3a4d55" />
      <path strokeWidth="2.4" d="M30 19v7m0 8v7M19 30h7m8 0h7" />
      <path fill="#e8b54d" d="M45 23h4v14h-4z" />
      <path strokeWidth="3" d="M13 53v5m38-5v5" />
    </>
  ),
};

export function MachineArt({ id }: { id: ServerId }) {
  return (
    <svg className="machine-icon" viewBox="0 0 64 64" fill="none" stroke="#16262d" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {machines[id]}
    </svg>
  );
}
