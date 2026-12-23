import { LightningChargeFill, ShieldLock } from "react-bootstrap-icons";

// Small illustrative SVGs keep the proof of concept self-contained.
export function ProjectArt({ type }) {
  return (
    <svg viewBox="0 0 120 120" className={"desk-art " + type} aria-hidden="true">
      {type === "charging" && (
        <g transform="skewY(-7)">
          <path d="M5 130 Q4 71 56 70" fill="none" stroke="#131528" strokeWidth="10" />
          <path d="M5 130 Q4 71 56 70" fill="none" stroke="#b566fa" strokeWidth="2" />
          <rect x="34" y="12" width="72" height="128" rx="18" fill="#343a50" stroke="#f5965f" />
          <rect
            x="50"
            y="14"
            width="58"
            height="128"
            rx="14"
            fill="#0c1220"
            stroke="#416ef9"
            strokeWidth="7"
          />
          <rect x="50" y="14" width="58" height="128" rx="14" fill="none" stroke="#7eeaff" strokeWidth="2" />
          <rect x="60" y="30" width="37" height="52" rx="8" fill="#092448" stroke="#445a94" />
          <LightningChargeFill x="66" y="40" width="26" height="34" color="#8cecff" />
        </g>
      )}
      {type === "buildings" && (
        <>
          <path d="M3 86 55 60 118 83 65 116Z" fill="#4a7133" stroke="#949d54" strokeWidth="3" />
          {[
            [58, 12, 63],
            [25, 32, 55],
            [90, 28, 58],
            [56, 55, 47],
          ].map(([x, y, h]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d={`M-15 6 0 0 15 6 15 ${h} 0 ${h + 7} -15 ${h}Z`} fill="#343551" stroke="#8484b3" />
              <path d="M-15 6 0 0 15 6 0 12Z" fill="#8bb449" />
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  d={`M-12 ${14 + i * 7} l11 5 13 -6`}
                  stroke={i % 2 ? "#b18463" : "#ffd27a"}
                  strokeDasharray="3 2"
                  strokeWidth="3"
                  fill="none"
                />
              ))}
            </g>
          ))}
        </>
      )}
      {type === "labs" && (
        <g transform="translate(6 18) skewY(-6)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${i * 25})`}>
              <rect x="6" y="6" width="95" height="23" rx="4" fill="#1e3347" stroke="#5d83ac" />
              <path d="M13 18H83" stroke="#0a1120" strokeWidth="13" strokeDasharray="4 2" />
              <circle cx="92" cy="16" r="3" fill="#82e6fd" />
            </g>
          ))}
          <ShieldLock x="45" y="34" width="60" height="60" color="#72beee" />
        </g>
      )}
    </svg>
  );
}
