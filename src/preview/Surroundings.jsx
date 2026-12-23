import { useMemo } from "react";
import { MeshReflectorMaterial, RoundedBox } from "@react-three/drei";
import {
  AdditiveBlending,
  NormalBlending,
  CatmullRomCurve3,
  DoubleSide,
  SRGBColorSpace,
  Vector3,
} from "three";
import { focalLength, pixel } from "./scene/calibration";
import { Peripherals } from "./scene/Peripherals";
import { HangingPlant } from "./Plant";

// Keep each assembly in local units corresponding to pixels at its anchor.
function At({ x, y, depth, ...props }) {
  return <group position={pixel(x, y, depth)} scale={1 - depth / focalLength} {...props} />;
}

function Block({ size, color, radius = 4, lit = false, ...props }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={2} {...props}>
      {lit ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={color} metalness={0.28} roughness={0.48} />
      )}
    </RoundedBox>
  );
}

// Soft light spill on the surfaces next to each strip. Depth testing keeps
// the glow behind the front bezel, with no full-screen postprocessing pass.
function Spill({ width, height, color, strength = 1, shadow = false, ...props }) {
  const gradient = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const radial = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    radial.addColorStop(0, "white");
    radial.addColorStop(0.35, "rgba(255,255,255,.4)");
    radial.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 128, 128);
    return canvas;
  }, []);
  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={strength}
        depthWrite={false}
        toneMapped={false}
        blending={shadow ? NormalBlending : AdditiveBlending}
      >
        <canvasTexture attach="map" args={[gradient]} />
      </meshBasicMaterial>
    </mesh>
  );
}

function Decal({ width, height, draw, ...props }) {
  const canvas = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = width * 3;
    el.height = height * 3;
    const ctx = el.getContext("2d");
    ctx.scale(3, 3);
    draw(ctx, width, height);
    return el;
  }, [width, height, draw]);
  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial transparent toneMapped={false} depthWrite={false}>
        <canvasTexture attach="map" args={[canvas]} colorSpace={SRGBColorSpace} />
      </meshBasicMaterial>
    </mesh>
  );
}

function Shelf({ width, hue, ...props }) {
  return (
    <group {...props}>
      <Block size={[width, 32, 220]} color="#241a2e" />
      <Block size={[width, 4, 6]} radius={1} position={[0, 15, 111]} color={hue} lit />
      <Spill width={width * 1.6} height={108} color={hue} position={[0, 17, 114]} />
    </group>
  );
}

function Books() {
  const labels = ["Software Engineering", "Cybersecurity", "Systems Design", "Blockchain"];
  return (
    <At x={107} y={529} depth={-494}>
      <Shelf width={620} hue="#ff7819" position={[-38, -112, -103]} />
      {labels.map((text, i) => (
        <group key={text} position={[(i % 2) * 4, 78 - i * 52, 0]} rotation-z={(i - 1) * 0.012}>
          <Block
            size={[327, 50, 154]}
            radius={8}
            color={["#503542", "#271f32", "#392637", "#332332"][i]}
            position-z={-77}
          />
          <Block size={[117, 39, 4]} radius={1} color="#aa8f88" position={[-108, 0, 1]} />
          <Block size={[16, 49, 6]} radius={2} color="#161322" position={[-40, 0, 2]} />
          <Decal
            width={188}
            height={32}
            position={[53, 0, 4]}
            draw={(ctx, w, h) => {
              ctx.fillStyle = "#f4ded1";
              ctx.font = "16px Arial";
              ctx.textBaseline = "middle";
              ctx.fillText(text, 13, h / 2, w - 15);
            }}
          />
        </group>
      ))}
    </At>
  );
}

function Mug() {
  const handle = useMemo(
    () =>
      new CatmullRomCurve3(
        [
          [-66, 43, 0],
          [-100, 48, 0],
          [-120, 18, 0],
          [-116, -26, 0],
          [-94, -52, 0],
          [-65, -49, 0],
        ].map((p) => new Vector3(...p)),
      ),
    [],
  );
  return (
    <At x={196} y={753} depth={435} rotation-y={-0.23}>
      <mesh>
        <cylinderGeometry args={[75, 72, 160, 52, 1, true]} />
        <meshStandardMaterial color="#211a29" metalness={0.33} roughness={0.25} side={DoubleSide} />
      </mesh>
      <mesh position-y={80} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[73, 3, 8, 56]} />
        <meshStandardMaterial color="#876983" metalness={0.55} />
      </mesh>
      <mesh position-y={76} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[72, 48]} />
        <meshBasicMaterial color="#09060d" />
      </mesh>
      <mesh>
        <tubeGeometry args={[handle, 36, 9, 10, false]} />
        <meshStandardMaterial color="#241727" metalness={0.55} roughness={0.24} />
      </mesh>
      <Decal
        width={68}
        height={54}
        position={[39, 10, 69]}
        rotation-y={0.53}
        draw={(ctx) => {
          ctx.font = "bold 40px Arial";
          ctx.fillStyle = "#eee0e5";
          ctx.fillText("AG", 3, 42);
          ctx.fillStyle = "#fda037";
          ctx.fillRect(11, 30, 13, 4);
          ctx.fillStyle = "#43d7fa";
          ctx.beginPath();
          ctx.arc(61, 14, 2, 0, Math.PI * 2);
          ctx.fill();
        }}
      />
    </At>
  );
}

function drawPenguin(ctx) {
  const body = new Path2D(
    "M23 51 Q13 52 21 39 L26 29 Q27 25 27 16 C27 1 43 2 44 14 Q44 22 51 31 Q64 48 55 51 L60 59 Q52 66 44 62 Q38 65 29 62 Q18 64 13 59 L16 52Z M20 51 L27 49 L32 60 M44 60 L49 49 L55 51 M29 20 L35 17 L42 20 L35 24 Z",
  );
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#fff1a4";
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ff6900";
  ctx.stroke(body);
  ctx.stroke(body);
  ctx.fillStyle = "#fff6c1";
  ctx.fillRect(31, 13, 2, 3);
  ctx.fillRect(37, 13, 2, 3);
}

function LinuxCube() {
  return (
    <At x={1560} y={697} depth={-30} rotation-y={-0.055}>
      <Block size={[122, 121, 118]} radius={6} color="#402339" />
      <Decal width={72} height={72} position={[0, 5, 60]} draw={drawPenguin} />
      <Spill width={127} height={132} color="#ff6a09" position={[0, 0, 61]} strength={0.45} />
      <Spill width={110} height={120} color="#ff7207" position={[54, -45, 63]} />
    </At>
  );
}

function Desk() {
  return (
    <>
      <group position={[0, -290, -2395]} rotation-y={0.22}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[5200, 1560]} />
          <MeshReflectorMaterial
            resolution={512}
            blur={[140, 55]}
            mixBlur={0.85}
            mixStrength={1.65}
            color="#342d47"
            metalness={0.43}
            roughness={0.62}
            mirror={0.22}
          />
        </mesh>
        <Block size={[5200, 130, 1560]} position-y={-66} color="#0b0810" />
      </group>
      {/* Project local pools of light and contact shadows onto the horizontal desktop. */}
      {[
        [78, 750, 186, 1240, "#ff6c11"],
        [316, 836, 115, 1310, "#ff9815"],
        [485, 817, 90, 900, "#ff6503"],
        [1340, 783, 245, 920, "#9030ff"],
        [1606, 780, 180, 1200, "#ff8409"],
        [872, 780, 1320, 350],
        [194, 836, 230, 200],
        [1015, 843, 757, 513],
        [1451, 832, 223, 236],
        [1555, 763, 230, 205],
      ].map(([x, y, width, length, color]) => {
        const depth = (289 * focalLength) / (y - 470.5);
        const scale = depth / focalLength;
        // Line up reflections with the eye-to-light ray on the table.
        const angle = color ? Math.atan((836 - x) / focalLength) : x === 1015 ? -0.21 : 0;
        return (
          <Spill
            key={x}
            width={width * scale}
            height={length * scale}
            position={[(x - 836) * scale, -289, -depth]}
            rotation={[-Math.PI / 2, 0, angle]}
            shadow={!color}
            color={color || "#06040a"}
            strength={color ? 0.95 : 1}
          />
        );
      })}
    </>
  );
}

function drawWorld(ctx) {
  const land = new Path2D(
    "M15 49L45 22 92 21 119 35 103 43 88 61 74 64 67 84 54 74 47 51 32 41ZM69 86L92 78 120 93 98 133 84 148 76 117ZM112 16L146 7 135 37 119 42ZM145 58L154 40 170 36 175 22 196 31 228 15 285 25 302 40 274 49 261 78 235 62 218 88 202 62 182 54 165 61ZM138 69L162 57 193 82 176 115 163 120 156 90 137 86ZM263 104L284 94 301 113 288 125 259 123Z",
  );
  ctx.clip(land);
  ctx.fillStyle = "#504676";
  for (let y = 0; y < 165; y += 3) for (let x = 0; x < 320; x += 3) ctx.fillRect(x, y, 2, 2);
}

function Studio() {
  return (
    <>
      <At x={836} y={470} depth={-1300}>
        <Block size={[4700, 2800, 32]} color="#0d0a16" />
        {[-750, -490, -225, 0, 210, 455, 723].map((x) => (
          <Block
            key={x}
            size={[210, 1600, 38]}
            color={x === 210 ? "#243151" : "#151222"}
            position={[x, 0, 25]}
          />
        ))}
        <Block size={[6, 1100, 8]} radius={1} color="#ff8d21" lit position={[-23, 0, 56]} />
        <Spill width={420} height={1200} color="#6619c1" position={[535, 160, 58]} />
        <Spill width={640} height={400} color="#ff6004" position={[-755, 98, 57]} />
        <Spill width={440} height={480} strength={0.6} color="#8724ff" position={[730, 74, 55]} />
      </At>
      <At x={102} y={218} depth={-880}>
        <Block size={[512, 30, 180]} color="#392636" position-z={-90} />
        <Block size={[550, 5, 5]} radius={1} color="#ff7813" lit position={[0, -157, -123]} />
        <Spill width={750} height={112} color="#ff6b09" position={[0, -156, -115]} />
      </At>
      <At x={1610} y={105} depth={-775} rotation-z={0.18}>
        <Block size={[330, 221, 24]} color="#251930" />
        <Block size={[311, 203, 12]} color="#0b0917" position-z={14} />
        <Decal width={310} height={164} position-z={22} draw={drawWorld} />
        {[-112, 112].map((y) => (
          <Block
            key={y}
            size={[340, 4, 4]}
            radius={1}
            color={y > 0 ? "#ae3aff" : "#ff8b29"}
            lit
            position={[0, y, 14]}
          />
        ))}
      </At>
      <At x={1625} y={595} depth={-480}>
        <Shelf width={493} hue="#ff9662" position-z={-110} />
      </At>
      <Books />
      <At x={113} y={198} depth={-650}>
        <HangingPlant />
      </At>
    </>
  );
}

export function Surroundings() {
  return (
    <>
      <Studio />
      <Desk />
      <LinuxCube />
      <Mug />
      <Peripherals />
    </>
  );
}
