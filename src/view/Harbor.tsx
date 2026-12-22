import React from "react";

// Hand-plotted fictional shoreline. Subdivide long reaches for a consistent
// engraved edge at any scale. No tiles, geographic data or external resources.
function shore(points: number[][]) {
  let seed = 718;
  function edge([x, y]: number[], [u, v]: number[]): string {
    if (Math.hypot(u - x, v - y) < 8)
      return "L" + Math.round(u) + " " + Math.round(v);
    seed = (seed * 16807) % 2147483647;
    const d = (seed / 2147483647 - 0.5) * 0.34;
    const mid = [(x + u) / 2 + (v - y) * d, (y + v) / 2 - (u - x) * d];
    return edge([x, y], mid) + edge(mid, [u, v]);
  }
  return (
    "M" +
    points[0].join(" ") +
    points
      .slice(1)
      .map((to, i) => edge(points[i], to))
      .join("") +
    "Z"
  );
}
const land = [
  [
    [-200, -200],
    [748, -160],
    [666, 34],
    [509, 142],
    [400, 171],
    [357, 222],
    [301, 213],
    [241, 276],
    [152, 322],
    [185, 415],
    [243, 438],
    [279, 411],
    [346, 433],
    [412, 512],
    [397, 560],
    [425, 584],
    [398, 602],
    [332, 603],
    [291, 642],
    [137, 590],
    [62, 622],
    [-37, 735],
    [-200, 880],
  ],
  [
    [1650, -170],
    [1226, -157],
    [1184, 51],
    [1040, 119],
    [1019, 163],
    [929, 191],
    [883, 251],
    [824, 267],
    [823, 300],
    [906, 316],
    [946, 275],
    [1000, 297],
    [1126, 238],
    [1178, 257],
    [1172, 323],
    [1140, 397],
    [1195, 413],
    [1254, 361],
    [1353, 376],
    [1580, 504],
  ],
  [
    [1620, 320],
    [1362, 477],
    [1268, 544],
    [1148, 536],
    [1055, 621],
    [1043, 646],
    [996, 649],
    [909, 729],
    [831, 739],
    [796, 810],
    [723, 814],
    [632, 911],
    [459, 922],
    [372, 995],
    [357, 1170],
    [1613, 1190],
  ],
  [
    [-207, 1110],
    [-24, 810],
    [109, 758],
    [188, 789],
    [238, 843],
    [183, 853],
    [139, 908],
    [206, 982],
    [251, 1157],
  ],
  [
    [601, 598],
    [627, 555],
    [671, 541],
    [704, 523],
    [734, 534],
    [721, 572],
    [674, 606],
    [640, 607],
    [624, 624],
    [601, 598],
  ],
  [
    [550, 640],
    [584, 610],
    [595, 622],
    [570, 652],
    [550, 640],
  ],
  [
    [766, 499],
    [773, 476],
    [804, 473],
    [802, 484],
    [766, 499],
  ],
  [
    [507, 259],
    [549, 226],
    [601, 226],
    [596, 244],
    [558, 271],
    [507, 259],
  ],
  [
    [836, 631],
    [862, 604],
    [874, 617],
    [873, 637],
    [836, 631],
  ],
]
  .map(shore)
  .join(" ");
export const Harbor = React.memo(function Harbor() {
  return (
    <svg
      className="harbor"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="water" x2=".85" y2="1">
          <stop stopColor="#0c213c" />
          <stop offset=".52" stopColor="#112c4f" />
          <stop offset="1" stopColor="#101e38" />
        </linearGradient>
        <linearGradient id="land" x2=".9" y2=".4">
          <stop stopColor="#254464" />
          <stop offset="1" stopColor="#345679" />
        </linearGradient>
        <pattern
          id="grid"
          width="150"
          height="150"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M150 0H0V150"
            fill="none"
            stroke="#d8e8de"
            strokeOpacity=".19"
          />
          <path
            d="M0 6V0H6M144 0H150V6M0 144V150H6M144 150H150V144"
            stroke="#aec8ba"
            strokeOpacity=".48"
            fill="none"
          />
        </pattern>
        <path id="coast" d={land} strokeLinejoin="round" />
        <pattern
          id="blocks"
          width="114"
          height="96"
          patternTransform="rotate(-24)"
          patternUnits="userSpaceOnUse"
        >
          <path
            fill="none"
            stroke="#9cbddd"
            strokeOpacity=".3"
            d="M0 0H114V96H0ZM4 0V96M0 4H114M45 0V96M0 37H114M0 70H114M76 37V96M28 4V37"
          />
          <path
            fill="#a4c5e5"
            opacity=".16"
            d="M8 9h15v22H8zM50 10h51v15H50zM51 42h20v23H51zM10 43h29v12H10zM81 76h27v15H81z"
          />
        </pattern>
        <clipPath id="district">
          <use href="#coast" />
        </clipPath>
      </defs>
      <rect width="1440" height="900" fill="url(#water)" />
      {[196, 142, 98, 64, 38, 19, 8].map((v, i) => (
        <g key={v}>
          <use
            href="#coast"
            stroke="#77bee5"
            strokeWidth={v + 1.5}
            opacity=".28"
          />
          <use
            href="#coast"
            stroke={
              [
                "#112e51",
                "#143457",
                "#153a5d",
                "#184061",
                "#1b4569",
                "#205179",
                "#2c5a7e",
              ][i]
            }
            strokeWidth={v}
          />
        </g>
      ))}
      <use
        href="#coast"
        stroke="#92c8ed"
        strokeWidth="1.25"
        fill="url(#land)"
      />
      <g clipPath="url(#district)">
        <path
          d="M-40 30L480 200 275 325 251 382 591 505 341 657 76 634 -30 489ZM1470 392 1081 581 946 743 1061 816 1170 755 1310 800 1480 712Z"
          fill="url(#blocks)"
        />
        <path
          d="M-14 218Q38 226 116 331T271 519L468 570M-5 551L183 457 251 325 447 92M822 971Q885 822 1034 748T1512 528"
          stroke="#adcec3"
          fill="none"
          strokeWidth="3"
          opacity=".35"
        />
      </g>
      <rect width="1440" height="900" fill="url(#grid)" />
      <g fill="none" stroke="#c5dcd2" opacity=".49">
        <path
          strokeDasharray="9 6"
          d="M389 551L529 465 880 367 1168 480 1450 411M529 465L646 371 916 55M880 367L951 551 829 684 495 828 368 958"
        />
        <circle cx="1070" cy="376" r="75" />
        <circle cx="1070" cy="376" r="68" strokeDasharray="1 4.34" />
        <path d="M1070 289V463M983 376H1157M1063 383L1070 328 1077 383 1070 415Z" />
        <path fill="#c5dcd2" d="M1070 328V376L1063 383Z" />
      </g>
      <g
        fill="#d6e1d7"
        opacity=".79"
        textAnchor="middle"
        fontFamily="Lora,serif"
        fontSize="15"
      >
        <text x="1070" y="283">
          N
        </text>
        <text x="164" y="482" transform="rotate(-24 164 482)" letterSpacing="3">
          Vila do Cais
        </text>
        <text
          x="720"
          y="421"
          transform="rotate(-15 720 421)"
          fontSize="23"
          letterSpacing="5"
        >
          Baía de Santa Bruma
        </text>
        <text x="738" y="639" transform="rotate(-19 738 639)">
          Ilha da Volta
        </text>
        <text
          x="1075"
          y="690"
          transform="rotate(-25 1075 690)"
          letterSpacing="2"
        >
          Ponta do Farol
        </text>
        <text x="501" y="734" transform="rotate(-22 501 734)" letterSpacing="3">
          Canal Sul
        </text>
      </g>
      {[
        [405, 559],
        [711, 542],
        [1047, 645],
        [831, 294],
      ].map(([x, y]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"} fill="#f1c387">
          <circle r="3" />
          <circle r="10" stroke="#f1c387" fill="none" />
          <path d="M0 -15V15M-15 0H15" stroke="#f1c387" strokeWidth=".7" />
        </g>
      ))}
    </svg>
  );
});
