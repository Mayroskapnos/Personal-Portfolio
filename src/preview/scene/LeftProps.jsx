import { useMemo } from "react";
import { CatmullRomCurve3, Float32BufferAttribute, Shape, SRGBColorSpace, Vector2, Vector3 } from "three";
import { At, Decal, Shelf } from "./StudioParts";
import { useStudioFinish } from "./StudioFinish";

const books = [
  ["Software Engineering", "#49303a", -0.033],
  ["Cybersecurity", "#221c2e", -0.012],
  ["Systems Design", "#382634", 0.005],
  ["Blockchain", "#302132", 0.026],
];

// One continuous wrap from the back cover around the convex spine to the front.
const jacket = new Shape();
jacket.moveTo(208, -25);
jacket.lineTo(1, -25);
jacket.bezierCurveTo(-9, -24, -9, 24, 1, 25);
jacket.lineTo(208, 25);
jacket.lineTo(208, 21.8);
jacket.lineTo(1, 21.8);
jacket.bezierCurveTo(-5, 21, -5, -21, 1, -21.8);
jacket.lineTo(208, -21.8);
jacket.closePath();
const jacketOptions = {
  depth: 219,
  bevelSize: 0.65,
  bevelThickness: 0.8,
  bevelSegments: 2,
  curveSegments: 14,
};

// Keep the worn leather edge on the rolled jacket itself. The longitudinal
// bevel has its own vertices, so it can catch the amber light independently.
function bindJacket(geometry) {
  const { position } = geometry.attributes;
  const color = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const tip = Math.max(0, position.getZ(i) - jacketOptions.depth);
    const edge = Math.max(0, Math.abs(position.getY(i)) - 24);
    const tone = 0.96 + 0.09 * edge;
    color[i * 3] = tone + 3.8 * tip;
    color[i * 3 + 1] = tone + 1.65 * tip;
    color[i * 3 + 2] = tone + 0.22 * tip;
  }
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
}

function paperEdges(ctx, width, height) {
  for (let i = 0; i < height * 3; i++) {
    ctx.fillStyle = `hsl(308 8% ${45 + 5 * Math.sin(i * 3.8) + 2 * Math.cos(i * 0.1)}%)`;
    ctx.fillRect(0, i / 3, width, 0.4);
  }
  const shadow = ctx.createLinearGradient(0, 0, 0, height);
  shadow.addColorStop(0, "#120c19d9");
  shadow.addColorStop(0.23, "#120c1911");
  shadow.addColorStop(0.84, "#120c1911");
  shadow.addColorStop(1, "#120c1966");
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, width, height);
}

function Book({ title, color, angle, index }) {
  const envMap = useStudioFinish();
  const lettering = useMemo(
    () => (ctx, width, height) => {
      const foil = ctx.createLinearGradient(0, 0, width, 0);
      foil.addColorStop(0, "#08091622");
      foil.addColorStop(0.6, "#140b1900");
      foil.addColorStop(0.95, "#ff78172e");
      foil.addColorStop(1, "#ff8b2755");
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, width, height);
      for (const x of [13, 19, 201]) {
        ctx.fillStyle = "#0e0a17bb";
        ctx.fillRect(x, 0, 2.4, height);
        ctx.fillStyle = index % 2 ? "#71556d" : "#df883c";
        ctx.fillRect(x + 2.5, 11, 0.9, 12);
      }
      ctx.fillStyle = "#f4dfea";
      ctx.font = "500 18px Arial";
      ctx.textBaseline = "middle";
      ctx.fillText(title, 34, height / 2, 146);
    },
    [index, title],
  );

  return (
    <group position={[-38 + (index % 2) * 2, 79 - index * 52, 23]} rotation={[0, 0.59, angle]}>
      <mesh rotation-y={Math.PI / 2}>
        <extrudeGeometry args={[jacket, jacketOptions]} onUpdate={bindJacket} />
        <meshStandardMaterial
          vertexColors
          color={color}
          roughness={0.51}
          metalness={0.025}
          envMap={envMap}
          envMapIntensity={0.49}
        />
      </mesh>
      <mesh position={[109, 0, -103]}>
        <boxGeometry args={[213, 42, 201]} />
        <meshStandardMaterial color="#a28d93" roughness={0.89} envMap={envMap} envMapIntensity={0.25} />
      </mesh>
      <Decal width={201} height={42} draw={paperEdges} rotation-y={-Math.PI / 2} position={[2.3, 0, -103]} />
      {/* The convex spine reaches 6.5 units plus the 0.65-unit jacket bevel. */}
      <Decal width={217} height={40} position={[109, 0, 7.6]} draw={lettering} />
    </group>
  );
}

export function Books() {
  return (
    <At name="Books" x={107} y={529} depth={-494}>
      <Shelf width={620} hue="#ff7819" position={[-38, -120, -103]} />
      {books.map(([title, color, angle], index) => (
        <Book key={title} title={title} color={color} angle={angle} index={index} />
      ))}
    </At>
  );
}

const mugProfile = [
  [0, -74],
  [60, -74],
  [64, -76],
  [69, -76],
  [72, -75],
  [73.5, -72],
  [74.3, -64],
  [74.6, 76],
  [74.4, 79],
  [73.4, 80.6],
  [71.8, 81.1],
  [70.2, 80.6],
  [69.2, 79],
  [68.7, 76],
  [68.2, -58],
  [66, -64],
  [60, -67],
  [0, -67],
].map(([r, y]) => new Vector2(r, y));

const handle = new CatmullRomCurve3(
  [
    [-66, 42, 2],
    [-86, 48, 0],
    [-106, 41, -4],
    [-116, 22, -6],
    [-117, -11, -7],
    [-108, -41, -5],
    [-90, -54, 0],
    [-66, -50, 2],
  ].map((p) => new Vector3(...p)),
);

function mugBrand() {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 216;
  const ctx = canvas.getContext("2d");
  ctx.scale(4, 4);
  ctx.fillStyle = "#efdfec";
  ctx.beginPath();
  ctx.moveTo(4, 46);
  ctx.lineTo(20, 10);
  ctx.lineTo(27, 10);
  ctx.lineTo(44, 46);
  ctx.lineTo(35, 46);
  ctx.lineTo(23.5, 20);
  ctx.lineTo(12, 46);
  ctx.fill();
  ctx.fillStyle = "#ffae44";
  ctx.fillRect(17, 34, 13, 4);
  ctx.font = "bold 49px Arial";
  ctx.fillStyle = "#efdfec";
  ctx.fillText("G", 39, 46);
  ctx.fillStyle = "#48dfff";
  ctx.beginPath();
  ctx.arc(76, 9, 2.7, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

export function Mug() {
  const envMap = useStudioFinish();
  const brand = useMemo(mugBrand, []);
  return (
    <At name="Mug" x={199} y={755} depth={480}>
      <mesh>
        <latheGeometry args={[mugProfile, 72]} />
        <meshStandardMaterial color="#241d29" roughness={0.21} envMap={envMap} envMapIntensity={0.74} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={80.7}>
        <torusGeometry args={[72, 0.9, 6, 64]} />
        <meshStandardMaterial color="#756078" roughness={0.19} envMap={envMap} envMapIntensity={0.7} />
      </mesh>
      <mesh>
        <tubeGeometry args={[handle, 40, 8.2, 12, false]} />
        <meshStandardMaterial color="#241d29" roughness={0.24} envMap={envMap} envMapIntensity={0.68} />
      </mesh>
      <mesh position-y={12}>
        <cylinderGeometry args={[74.9, 74.9, 52, 24, 1, true, 0.09, 1.02]} />
        <meshBasicMaterial transparent toneMapped={false} depthWrite={false}>
          <canvasTexture attach="map" args={[brand]} colorSpace={SRGBColorSpace} />
        </meshBasicMaterial>
      </mesh>
    </At>
  );
}
