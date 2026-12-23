import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Matrix4,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from "three";
import { At, Block, Spill } from "./StudioParts";

const orange = "#ff8b1f";

const rows = [
  "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Del Home End Ins Prt",
  "~ 1 2 3 4 5 6 7 8 9 0 - = Back:2 Num / * -",
  "Tab:1.5 Q W E R T Y U I O P [ ] |:1.5 7 8 9 +",
  "Caps:1.8 A S D F G H J K L ; ' Enter:2.2 4 5 6 Skip",
  "Shift:2 Z X C V B N M , . / Shift:2 ↑ Fn 1 2 3 Ent",
  "Ctrl Win Alt Space:6 Alt Fn Ctrl ← ↓ → 0:2 . Skip",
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
  return cells
    .map(({ label, span }) => {
      const x = left + (span * step) / 2;
      left += span * step;
      const tall = label === "+" || label === "Ent";
      return { x, z: 24 + i * 38 + (tall ? 19 : 0), width: step * span - 2.1, depth: tall ? 72 : 34, label };
    })
    .filter((key) => key.label !== "Skip");
});

// Three bevel stations around an octagonal footprint. All cap sizes share
// the same 38-triangle geometry, including the space bar and tall keypad keys.
function keycap() {
  const vertices = [],
    indices = [];
  for (const [level, inset] of [
    [-3, 0],
    [1.8, 0.9],
    [3, 2],
  ]) {
    const x = 11 - inset,
      z = 17 - inset;
    for (const [i, k] of [
      [-x + 2, -z],
      [-x, -z + 2],
      [-x, z - 2],
      [-x + 2, z],
      [x - 2, z],
      [x, z - 2],
      [x, -z + 2],
      [x - 2, -z],
    ])
      vertices.push(i, level, k);
  }
  for (let i = 0; i < 16; i++) {
    const j = i % 8 === 7 ? i - 7 : i + 1;
    indices.push(i, j, j + 8, i, j + 8, i + 8);
  }
  for (let i = 17; i < 23; i++) indices.push(16, i, i + 1);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Keyboard() {
  const caps = useRef();
  const shape = useMemo(keycap, []);
  const legends = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = boardWidth * 3;
    canvas.height = boardDepth * 3;
    const ctx = canvas.getContext("2d");
    ctx.scale(3, 3);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 11px Arial";
    ctx.fillStyle = "#dfd9f2";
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
    keys.forEach(({ x, z, width, depth }, i) => {
      transform.makeScale(width / 22, 1, depth / 34).setPosition(x - boardWidth / 2, 8, z - boardDepth / 2);
      caps.current.setMatrixAt(i, transform);
      caps.current.setColorAt(i, color.set(i % 7 === 0 ? "#544c6c" : "#494661"));
    });
    caps.current.instanceMatrix.needsUpdate = true;
    caps.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group name="Keyboard" position={[134, -283, -1949]} rotation-y={0.27}>
      <Block size={[boardWidth, 14, boardDepth]} radius={6} color="#1e1a2c" />
      <Block size={[boardWidth - 5, 2, boardDepth - 5]} radius={0.8} position-y={6.2} color="#120f1f" />
      <Block size={[boardWidth - 12, 2.1, 1]} position={[0, 2.3, boardDepth / 2]} color={orange} lit />
      <Block size={[1, 1.8, boardDepth - 12]} position={[-boardWidth / 2, 2.3, 0]} color={orange} lit />
      <Spill width={360} height={13} position={[47, 2.3, boardDepth / 2 + 1]} color="#ff6c14" />
      <instancedMesh ref={caps} args={[shape, undefined, keys.length]}>
        <meshStandardMaterial metalness={0.22} roughness={0.39} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position-y={11.2}>
        <planeGeometry args={[boardWidth, boardDepth]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Stations along the mouse from the button tips to the palm rest. The seam
// rises over the thumb grip before dropping back down around the heel.
const stations = [
  [-83, 21, 19, 1],
  [-80, 24, 20, 17],
  [-68, 30, 24, 31],
  [-48, 37, 27, 38],
  [-22, 46, 26, 40],
  [4, 49, 20, 41],
  [28, 46, 13, 44],
  [57, 34, 9, 41],
  [76, 19, 9, 27],
  [83, 10, 8, 1],
];
const crown = new CatmullRomCurve3(stations.map(([x, top, , width]) => new Vector3(x, top, width)));
const split = new CatmullRomCurve3(stations.map(([x, , edge]) => new Vector3(x, edge, 0)));
const mouseSections = Array.from({ length: 41 }, (_, i) => {
  const { x, y, z } = crown.getPoint(i / 40);
  return { x, top: y, width: z, seam: split.getPoint(i / 40).y };
});

function shellGeometry(upper) {
  const vertices = [],
    indices = [];
  const count = upper ? 24 : 12;
  mouseSections.forEach(({ x, top, seam, width }, row) => {
    for (let i = 0; i <= count; i++) {
      const angle = (i / count - 0.5) * Math.PI;
      const z = Math.sin(angle) * width;
      const curve = Math.max(0, Math.cos(angle));
      const y = upper ? seam + 0.85 + (top - seam) * curve ** 0.83 : seam * (1 - curve ** 0.43);
      vertices.push(x, y, z);
      if (row && i) {
        const d = row * (count + 1) + i,
          a = d - count - 2;
        if (upper) indices.push(a, a + 1, d, a, d, d - 1);
        else indices.push(a, d, a + 1, a, d - 1, d);
      }
    }
  });
  const result = new BufferGeometry();
  result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  result.setIndex(indices);
  result.computeVertexNormals();
  return result;
}

function Tube({ points, radius, color, lit = false }) {
  const path = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points]);
  return (
    <mesh>
      <tubeGeometry args={[path, 30, radius, 6, false]} />
      {lit ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={color} metalness={0.28} roughness={0.38} />
      )}
    </mesh>
  );
}

function Mouse() {
  const top = useMemo(() => shellGeometry(true), []);
  const base = useMemo(() => shellGeometry(false), []);
  useEffect(
    () => () => {
      top.dispose();
      base.dispose();
    },
    [top, base],
  );
  const trim = mouseSections.map(({ x, seam, width }) => [x, seam + 0.4, width]);
  const buttons = mouseSections.slice(0, 17).map(({ x, top: y }) => [x, y + 0.73, 0]);
  return (
    <group name="Mouse" position={[490, -290, -1961]} rotation-y={0.22}>
      <mesh geometry={base}>
        <meshStandardMaterial color="#201c28" roughness={0.55} />
      </mesh>
      <mesh geometry={top}>
        <meshStandardMaterial color="#514b71" roughness={0.34} metalness={0.38} />
      </mesh>
      <Tube points={trim} radius={0.91} color="#1c1221" />
      <Tube points={trim.slice(0, 14)} radius={0.99} color="#f98620" lit />
      <Tube points={trim.slice(-10)} radius={0.96} color="#983ac6" lit />
      <Tube points={buttons} radius={0.82} color="#090913" />
      <Tube
        points={[
          [-30, 25.9, 39],
          [-17, 39.9, 29],
          [-10, 46.5, 16],
          [-7, 49.3, 0],
          [-10, 46.5, -16],
          [-17, 39.9, -29],
          [-30, 25.9, -39],
        ]}
        radius={0.75}
        color="#120f19"
      />
      <mesh position={[-45, 37.2, 0]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[8, 8, 6.4, 20]} />
        <meshStandardMaterial color="#12101f" roughness={0.45} />
      </mesh>
      <mesh position={[-45, 37.2, 0]}>
        <torusGeometry args={[8, 0.7, 5, 22]} />
        <meshStandardMaterial color="#a591aa" metalness={0.54} roughness={0.29} />
      </mesh>
    </group>
  );
}

const profile = (pairs) => pairs.map(([r, x]) => new Vector2(r, x));
const cushion = profile([
  [0, -6],
  [18, -6.5],
  [21, -9],
  [23, -18],
  [25, -24],
  [28, -27.8],
  [33, -29],
  [39, -28],
  [44, -25],
  [46.5, -20],
  [47, -12],
  [46, -7],
  [43, -4],
  [39, -2],
]);
const cup = profile([
  [0, -4],
  [42, -4],
  [45, -3],
  [46, 1],
  [46, 9],
  [45, 12],
  [44.5, 21],
  [43, 26],
  [40, 30],
  [36, 32],
  [29, 33],
  [0, 33],
]);

function EarCup({ side }) {
  return (
    <group
      position={[side === 1 ? 42 : -62, -38, 20]}
      rotation={[0, side === 1 ? -1.05 : -0.91, side * -0.26]}
      scale={[1, 1.21, 1]}
    >
      <mesh rotation-z={(-side * Math.PI) / 2}>
        <latheGeometry args={[cup, 48]} />
        <meshStandardMaterial color="#302a42" metalness={0.54} roughness={0.3} />
      </mesh>
      <mesh rotation-z={(-side * Math.PI) / 2}>
        <latheGeometry args={[cushion, 56]} />
        <meshStandardMaterial color="#171525" roughness={0.57} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 3}>
        <torusGeometry args={[46, 1.1, 6, 48]} />
        <meshStandardMaterial color="#816583" metalness={0.51} roughness={0.36} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 11}>
        <torusGeometry args={[45.2, 1.1, 6, 48]} />
        <meshStandardMaterial color="#0e0c15" />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 26}>
        <torusGeometry args={[43, 1.7, 8, 48]} />
        <meshBasicMaterial color={orange} toneMapped={false} />
      </mesh>
      <mesh rotation-y={Math.PI / 2} position-x={side * 27}>
        <torusGeometry args={[43, 0.73, 5, 48]} />
        <meshBasicMaterial color="#ffdc8c" toneMapped={false} />
      </mesh>
    </group>
  );
}

function arch(radius, height, thickness) {
  const shape = new Shape();
  shape.absellipse(0, 30, radius, height, 0, Math.PI, false);
  shape.absellipse(0, 30, radius - thickness, height - thickness, Math.PI, 0, true);
  shape.closePath();
  return shape;
}

const headband = arch(88, 104, 7);
const padding = arch(81, 97, 10);
const arcOptions = { depth: 29, bevelSize: 1.6, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 20 };

function Headphones() {
  return (
    <At name="Headphones" x={1591} y={430} depth={-400}>
      <group name="HeadphoneStand">
        <Block size={[142, 17, 82]} radius={3} position={[0, -144, 0]} color="#241b2a" />
        <mesh position-y={-11}>
          <cylinderGeometry args={[7.5, 9, 254, 24]} />
          <meshStandardMaterial color="#675369" metalness={0.64} roughness={0.33} />
        </mesh>
        <mesh position-y={-130}>
          <cylinderGeometry args={[10, 14, 11, 24]} />
          <meshStandardMaterial color="#3a2d42" metalness={0.62} roughness={0.37} />
        </mesh>
        <Block size={[54, 18, 45]} radius={7} position-y={109} color="#271c2f" />
      </group>
      <group rotation-y={-0.21} position-z={-5}>
        <mesh>
          <extrudeGeometry args={[headband, arcOptions]} />
          <meshStandardMaterial color="#3c2a43" metalness={0.62} roughness={0.31} />
        </mesh>
        <mesh>
          <extrudeGeometry args={[padding, arcOptions]} />
          <meshStandardMaterial color="#140f1b" roughness={0.57} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 84, 23, 12]} rotation-z={-side * 0.13}>
            <Block size={[12, 31, 32]} radius={2} color="#534056" position-y={16} />
            <Block size={[6, 39, 18]} radius={2} color="#302335" position-y={-13} />
          </group>
        ))}
      </group>
      <EarCup side={-1} />
      <EarCup side={1} />
    </At>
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
