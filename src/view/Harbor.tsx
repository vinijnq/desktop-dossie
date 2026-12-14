import React from "react";

// Deterministic scenery. The wallpaper is independent of the simulation clock.
export const Harbor = React.memo(function Harbor() {
  let seed = 1847;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return (
    <svg
      className="harbor"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#111d40" />
          <stop offset=".39" stopColor="#4e538e" />
          <stop offset=".74" stopColor="#ca819a" />
          <stop offset="1" stopColor="#ffbf87" />
        </linearGradient>
        <linearGradient id="sea" x2="0" y2="1">
          <stop stopColor="#665a8a" />
          <stop offset=".45" stopColor="#2c3763" />
          <stop offset="1" stopColor="#0e1833" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#ffd79f" stopOpacity=".51" />
          <stop offset="1" stopColor="#ff9587" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam">
          <stop stopColor="#ffe9bb" stopOpacity="0" />
          <stop offset="1" stopColor="#ffe9bb" stopOpacity=".5" />
        </linearGradient>
        <g id="home">
          <path d="M0 0v-34l16-14 17 14V0" fill="#202341" />
          <path d="M3-33h7v11H3zm15 0h5v11h-5z" fill="#ffc688" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0H1600V690H0z" />
      {Array.from({ length: 185 }, (_, i) => (
        <circle
          key={i}
          cx={random() * 1600}
          cy={random() * 410}
          r={random() * 1.45 + 0.2}
          opacity={random() * 0.8}
          fill="#fff4df"
        />
      ))}
      <circle fill="url(#halo)" cx="1100" cy="435" r="390" />
      <circle fill="#ffe7bc" cx="1100" cy="435" r="100" />
      <g fill="#ffd3b5" opacity=".4">
        <path d="M555 408h465l-146-11-42-18-91 7-31 9zM956 481h422l-207-5-42-10-118 8zM1097 314h534l-154-12-94-25-81 9-69 16z" />
      </g>
      <g fill="none" stroke="#282a50" strokeWidth="3">
        <path d="M933 349q14-5 26 9 6-14 26-16M909 322q10-6 18 3 6-12 15-12M998 377q12-6 21 6 4-12 15-13" />
      </g>
      <path
        fill="#80618a"
        d="M0 397L323 551 549 487 604 513 635 510 844 576 912 574 1020 597 1325 506 1432 508 1600 444V702H0"
      />
      <path
        fill="#514c7b"
        d="M0 515l312-60 135 54 80-13 244 93 202 25 116 32 87-30 154-26 250-93 50 187H0"
      />
      <path
        fill="#353860"
        d="M0 470l290 100 170-26 299 76 136 17 81 23 84 9v27H0"
      />
      {Array.from({ length: 68 }, (_, i) => {
        const x = random() * 975,
          h = 12 + random() * Math.min(100, (980 - x) * 0.15);
        return (
          <g key={i} transform={`translate(${x} ${690 - h})`}>
            <rect width="35" height={h} fill="#30325b" />
            <path
              d="M5 5h6v4H5zm14 0h7v4h-7z"
              fill="#ffbb7b"
              opacity={random()}
            />
          </g>
        );
      })}
      <path fill="url(#sea)" d="M0 681H1600V1000H0z" />
      {Array.from({ length: 610 }, (_, i) => {
        const d = random(),
          x =
            i % 3 ? random() * 1600 : 1100 + (random() - 0.5) * (55 + 270 * d);
        return (
          <rect
            key={i}
            x={x}
            y={682 + d * 318}
            width={random() * 65 + 4}
            height={random() * 3 + 0.5}
            rx="2"
            fill={i % 3 ? "#adb5ef" : "#ffd4a0"}
            opacity={random() * (i % 3 ? 0.28 : 0.96) * (1 - d)}
          />
        );
      })}
      <path
        fill="#212342"
        d="M1140 701l25-20 41-8 31-25 31-6 28-24 90-27 109-8 105-83v230l-165-8-149-21z"
      />
      <path
        fill="#181d3a"
        d="M1202 694l101-19 37-38 76-16 52-39 132-27v204l-51-2-88-31-179-18z"
      />
      <path d="M700 320l620 120-620 60z" fill="url(#beam)" />
      <g transform="translate(1320 440)">
        <path d="M-32 191l18-172h28l17 172" fill="#ffdaac" />
        <path d="M-22 95h44l5 40h-54z" fill="#b64f55" />
        <path d="M0 19h15l18 173H0" opacity=".49" fill="#552e53" />
        <path
          d="M-22 19h44v7h-44zM-23-13L0-34l23 21zM-7 45h6v14h-6zm0 105h6v13h-6z"
          fill="#191e40"
        />
        <path
          d="M0-52v29M-26 4v16h52V4z"
          stroke="#191e40"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M-15-11h30v25h-30z"
          fill="#fff5b6"
          stroke="#38294a"
          strokeWidth="3"
        />
        <circle r="68" fill="url(#halo)" />
      </g>
      <use href="#home" x="1348" y="621" />
      <use href="#home" x="1392" y="604" />
      <path
        d="M1405 588Q1450 610 1501 526T1600 494M1501 493v108M1488 510h26"
        stroke="#171b37"
        strokeWidth="4"
        fill="none"
      />
      <g fill="#121933">
        <path d="M0 611l185 126 133 54 175 15 50 40-543 42zM1600 724l-143 13-64 62-79 22-79 91-179 88h544z" />
        <path d="M0 742h688v17H0zm490 14h13v109h-13zm151 0h19v116h-19zm-88 0h11v108h-11z" />
        <path d="M822 745h115l-26 19h-69zm32-22h39l16 22h-55zM880 669h3v57h-3z" />
      </g>
      <path d="M863 729h9v8h-9zm16 0h9v8h-9z" fill="#ffce80" />
    </svg>
  );
});
