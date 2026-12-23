import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, CatmullRomCurve3, Color, Matrix4, SRGBColorSpace, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { focalLength, pixel } from "./calibration";

const orange = "#ff8b1f";
const black = "#151324";

function Part({ size, radius = 3, color = black, ...props }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={2} bevelSegments={2} {...props}>
      <meshStandardMaterial color={color} metalness={0.42} roughness={0.38} />
    </RoundedBox>
  );
}

const rows = [
  "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Del Home End Ins Prt",
  "~ 1 2 3 4 5 6 7 8 9 0 - = Back:2 Num / * -",
  "Tab:1.5 Q W E R T Y U I O P [ ] |:1.5 7 8 9 +",
  "Caps:1.8 A S D F G H J K L ; ' Enter:2.2 4 5 6 +",
  "Shift:2 Z X C V B N M , . / Shift:2 ↑ Fn 1 2 3 Ent",
  "Ctrl Win Alt Space:6 Alt Fn Ctrl ← ↓ → 0:2 . Ent",
];

const boardWidth = 458;
const boardDepth = 237;
const keys = rows.flatMap((row, i) => {
  const cells = row.split(" ").map((code) => {
    const [label, size] = code.split(":");
    return { label, span: Number(size) || 1 };
  });
  const step = (boardWidth - 14) / cells.reduce((sum, cell) => sum + cell.span, 0);
  let left = 7;
  return cells.map(({ label, span }) => {
    const x = left + (span * step) / 2;
    left += span * step;
    return { x, z: 24 + i * 38, width: step * span - 2.4, label };
  });
});

function Keyboard() {
  const caps = useRef();
  const shape = useMemo(() => new RoundedBoxGeometry(22, 6, 34, 1, 2), []);
  const legends = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = boardWidth * 3;
    canvas.height = boardDepth * 3;
    const ctx = canvas.getContext("2d");
    ctx.scale(3, 3);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 9px Arial";
    ctx.fillStyle = "#cbc4e3";
    keys.forEach(({ label, x, z, width }) => {
      if (label !== "Space") ctx.fillText(label, x, z, width - 5);
    });
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, []);
  useEffect(
    () => () => {
      legends.dispose();
      shape.dispose();
    },
    [legends, shape],
  );

  useLayoutEffect(() => {
    const transform = new Matrix4();
    const color = new Color();
    keys.forEach(({ x, z, width }, i) => {
      transform.makeScale(width / 22, 1, 1).setPosition(x - boardWidth / 2, 8, z - boardDepth / 2);
      caps.current.setMatrixAt(i, transform);
      caps.current.setColorAt(i, color.set(i % 7 === 0 ? "#3d3753" : "#2c2941"));
    });
    caps.current.instanceMatrix.needsUpdate = true;
    caps.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group position={[133, -283, -1915]} rotation-y={0.21}>
      <Part size={[boardWidth, 14, boardDepth]} radius={6} />
      <RoundedBox args={[boardWidth + 1, 2, boardDepth + 1]} radius={0.9} position-y={2}>
        <meshBasicMaterial color={orange} toneMapped={false} />
      </RoundedBox>
      <instancedMesh ref={caps} args={[shape, undefined, keys.length]}>
        <meshStandardMaterial metalness={0.28} roughness={0.48} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position-y={11.2}>
        <planeGeometry args={[boardWidth, boardDepth]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Mouse() {
  return (
    <group position={[480, -275, -1922]} rotation-y={0.24}>
      <mesh scale={[78, 15, 49]}>
        <sphereGeometry args={[1, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#0e0c17" roughness={0.57} />
      </mesh>
      <mesh scale={[78, 33, 49]} position-y={2}>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#413d61" roughness={0.32} metalness={0.4} />
      </mesh>
      <mesh scale={[78, 49, 48]} rotation-x={Math.PI / 2} position-y={1}>
        <torusGeometry args={[1, 0.016, 6, 64]} />
        <meshBasicMaterial color={orange} toneMapped={false} />
      </mesh>
      <mesh position={[-38, 29, 0]}>
        <cylinderGeometry args={[6, 6, 6, 18]} />
        <meshStandardMaterial color="#090913" />
      </mesh>
    </group>
  );
}

function Band({ points, radius, color }) {
  const path = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points]);
  return (
    <mesh>
      <tubeGeometry args={[path, 40, radius, 10, false]} />
      <meshStandardMaterial color={color} metalness={0.35} roughness={0.38} />
    </mesh>
  );
}

function EarCup({ side }) {
  return (
    <group
      position={[side === 1 ? 58 : -66, -39, 20]}
      rotation={[0, side === 1 ? -1.08 : -0.88, side * -0.28]}
      scale={[1, 1.15, 1]}
    >
      <mesh rotation-z={Math.PI / 2} position-x={side * 11}>
        <cylinderGeometry args={[46, 46, 32, 48]} />
        <meshStandardMaterial color="#483958" metalness={0.48} roughness={0.33} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={-side * 13}>
        <torusGeometry args={[32, 15, 14, 44]} />
        <meshStandardMaterial color="#272234" roughness={0.55} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 3}>
        <torusGeometry args={[46, 1.3, 8, 40]} />
        <meshStandardMaterial color="#a385b5" metalness={0.48} roughness={0.31} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 28}>
        <torusGeometry args={[43, 2.2, 8, 40]} />
        <meshBasicMaterial color={orange} toneMapped={false} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position-x={side * 30}>
        <cylinderGeometry args={[39, 39, 7, 44]} />
        <meshStandardMaterial color="#302a44" metalness={0.52} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Headphones() {
  return (
    <group position={pixel(1585, 430, -400)} scale={1 + 400 / focalLength}>
      <Part size={[142, 14, 81]} position={[0, -144, 0]} />
      <mesh position-y={-11}>
        <cylinderGeometry args={[6, 8, 254, 24]} />
        <meshStandardMaterial color="#62546c" metalness={0.68} roughness={0.34} />
      </mesh>
      <Part size={[52, 18, 45]} radius={7} position-y={109} />
      <Band
        points={[
          [-87, 25, 16],
          [-76, 80, 14],
          [-44, 115, 10],
          [0, 124, 9],
          [46, 112, 7],
          [81, 77, 7],
          [89, 24, 8],
        ]}
        radius={11}
        color="#1e1623"
      />
      <Band
        points={[
          [-87, 42, 22],
          [-74, 88, 21],
          [-42, 120, 17],
          [0, 130, 16],
          [47, 117, 14],
          [81, 82, 15],
        ]}
        radius={1.6}
        color="#a28bbf"
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Part size={[12, 45, 28]} radius={4} position={[side * 87, 17, 15]} color="#433656" />
          <EarCup side={side} />
        </group>
      ))}
    </group>
  );
}

export function Peripherals() {
  return (
    <>
      <Keyboard />
      <Mouse />
      <Headphones />
    </>
  );
}
