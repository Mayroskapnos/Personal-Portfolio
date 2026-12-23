import { useId } from "react";
import { LightningChargeFill, ShieldLock } from "react-bootstrap-icons";

function Charger({ metal, glow }) {
  return (
    <g>
      <path d="M32 120V25Q33 5 54 3L92 7 100 120Z" fill={metal} stroke="#ef9a6f" />
      <path d="M33 118V30Q35 13 52 11L72 13V120Z" fill="#141320" opacity=".65" />
      <path d="M25 67V50L31 43 41 45V64L35 69Z" fill={metal} />
      <path d="M-5 119Q4 77 18 73T32 54" stroke="#080915" strokeWidth="10" fill="none" />
      <path d="M-5 119Q4 77 18 73T32 54" stroke="#ac5bcc" strokeWidth="3" fill="none" />
      <g transform="translate(48 7) skewY(4)">
        <rect width="63" height="130" rx="14" fill="#111126" stroke={metal} strokeWidth="4" />
        <path d="M7 120V17Q7 6 18 6H49Q57 6 57 16V120" fill="#070e19" stroke="#166cff" strokeWidth="9" />
        <path
          d="M7 120V17Q7 6 18 6H49Q57 6 57 16V120"
          fill="none"
          stroke="#89ffff"
          strokeWidth="2.4"
          style={{ filter: "drop-shadow(0 0 3px #4adfff)" }}
        />
        <rect x="17" y="16" width="31" height="50" rx="8" fill={glow} stroke="#303b59" />
        <LightningChargeFill x="24" y="28" width="17" height="23" color="#9afaff" />
        <path d="M29 60H35" stroke="#6bdeff" strokeWidth="2" />
      </g>
    </g>
  );
}

function Buildings({ metal }) {
  return (
    <>
      <path d="M4 86 55 59 117 82V92L66 118 4 95Z" fill={metal} />
      <path d="M4 85 55 59 117 82 66 111Z" fill="#466432" stroke="#b09a6b" strokeWidth="2" />
      {[
        [59, 6, 65],
        [26, 27, 56],
        [92, 25, 55],
        [58, 49, 47],
      ].map(([x, y, h]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={`M-15 6 0 0 15 6 15 ${h} 0 ${h + 7} -15 ${h}Z`} fill="#343650" stroke="#8583a4" />
          <path d={`M0 12 15 6 15 ${h} 0 ${h + 7}Z`} fill="#13192d" />
          <path d="M-15 6 0 0 15 6 0 12Z" fill="#779638" stroke="#b5ac88" />
          <path d="M-9 6 0 2 9 6 0 10Z" fill="#374c1d" />
          {Array.from({ length: Math.floor((h - 13) / 6) }, (_, i) => (
            <path
              key={i}
              d={`M-12 ${14 + i * 6} l11 5 13 -6`}
              stroke={["#a1bbd9", "#dbb877", "#ffce7e"][i % 3]}
              strokeDasharray="2.2 2.5"
              strokeWidth="2.6"
              fill="none"
            />
          ))}
        </g>
      ))}
      {[
        [12, 76],
        [19, 82],
        [34, 89],
        [41, 84],
        [77, 80],
        [87, 90],
        [104, 78],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${y}v9`} stroke="#b08056" strokeWidth="2" />
          <ellipse cx={x} cy={y} rx="5" ry="8" fill="#28481d" />
          <ellipse cx={x - 1} cy={y - 2} rx="4" ry="6" fill="#73a92e" />
        </g>
      ))}
    </>
  );
}

function LabServers({ metal }) {
  return (
    <g transform="translate(5 29) skewY(-6)">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${i * 25})`}>
          <path d="M6 4 26 -11H107L100 4Z" fill={metal} />
          <path d="M100 4 107 -11V13L100 27Z" fill="#101a2e" />
          <rect x="6" y="4" width="94" height="23" rx="4" fill={metal} stroke="#5d83ac" />
          <rect x="10" y="7" width="84" height="17" rx="2" fill="#122033" />
          <path d="M13 16H79" stroke="#050d18" strokeWidth="13" strokeDasharray="3 2" />
          <circle cx="87" cy="15" r="2" fill="#82e6fd" />
        </g>
      ))}
      <ShieldLock
        x="50"
        y="32"
        width="54"
        height="54"
        color="#8dcbed"
        style={{ filter: "drop-shadow(0 2px 3px #000)" }}
      />
    </g>
  );
}

export function ProjectArt({ type }) {
  // The focus dialog can mount a second set of illustrations.
  const id = useId();
  const metal = `url(#${id}-metal)`;
  return (
    <svg viewBox="0 0 120 120" className={"desk-art " + type} aria-hidden="true">
      <defs>
        <linearGradient id={id + "-metal"} x1="0" x2="1" y1="0" y2=".35">
          <stop stopColor={type === "charging" ? "#e78c57" : "#25466a"} />
          <stop offset=".23" stopColor="#292333" />
          <stop offset=".62" stopColor="#15182b" />
          <stop offset=".88" stopColor="#5c7da1" />
          <stop offset="1" stopColor="#152337" />
        </linearGradient>
        <radialGradient id={id + "-glow"}>
          <stop stopColor="#1688e2" />
          <stop offset="1" stopColor="#071027" />
        </radialGradient>
      </defs>
      {type === "charging" && <Charger metal={metal} glow={`url(#${id}-glow)`} />}
      {type === "buildings" && <Buildings metal={metal} />}
      {type === "labs" && <LabServers metal={metal} />}
    </svg>
  );
}
