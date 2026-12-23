import { CatmullRomCurve3, DoubleSide, Vector3 } from "three";

const stems = [
  [
    [0, 61, 0],
    [-60, 130, 0],
    [-107, 119, -10],
    [-128, 45, 17],
    [-143, -70, 20],
  ],
  [
    [0, 64, 0],
    [-41, 120, 0],
    [-57, 100, 17],
    [-81, 25, 55],
    [-89, -112, 53],
  ],
  [
    [0, 60, 0],
    [25, 195, -10],
    [67, 206, 0],
    [96, 239, -10],
  ],
  [
    [0, 62, 0],
    [40, 125, 44],
    [69, 63, 70],
    [54, -54, 65],
    [-39, -184, 42],
  ],
  [
    [0, 60, 0],
    [24, 131, 12],
    [82, 122, 10],
    [102, 28, 12],
  ],
  [
    [0, 61, 0],
    [-16, 113, -10],
    [-50, 161, 22],
    [-47, 206, 20],
  ],
].map((points) => new CatmullRomCurve3(points.map((p) => new Vector3(...p))));

// Fold each leaf along its central vein, widening toward the stem.
const leafVertices = new Float32Array([
  0, 20, 0, -9, 11, 0, 0, 8, 4, 9, 11, 0, -12, -3, -1, 0, -4, 4, 12, -3, -1, -8, -14, -4, 0, -14, 0, 8, -14,
  -4, 0, -25, -6,
]);
const leafFaces = [
  0, 1, 2, 0, 2, 3, 1, 4, 2, 4, 5, 2, 2, 5, 3, 5, 6, 3, 4, 7, 5, 7, 8, 5, 5, 8, 6, 8, 9, 6, 7, 10, 8, 8, 10,
  9,
];

function Leaf({ point, side, index }) {
  const size = 1 - index * 0.035;
  return (
    <mesh
      position={point}
      rotation={[0.65 * Math.sin(index), 0.35 * Math.sin(index), side * (1.17 - index * 0.055)]}
      scale={size}
    >
      <bufferGeometry
        onUpdate={(g) => {
          g.setIndex(leafFaces);
          g.computeVertexNormals();
        }}
      >
        <bufferAttribute attach="attributes-position" args={[leafVertices, 3]} />
      </bufferGeometry>
      <meshStandardMaterial
        color={["#456527", "#244928", "#527e30"][index % 3]}
        roughness={0.5}
        side={DoubleSide}
      />
    </mesh>
  );
}

export function HangingPlant() {
  return (
    <group>
      <mesh position-y={39}>
        <cylinderGeometry args={[60, 43, 82, 32]} />
        <meshStandardMaterial color="#31202a" metalness={0.5} roughness={0.4} />
      </mesh>
      {stems.map((curve, i) => (
        <group key={i}>
          <mesh>
            <tubeGeometry args={[curve, 28, 1.65, 5, false]} />
            <meshStandardMaterial color="#67762d" />
          </mesh>
          {Array.from({ length: 10 }, (_, j) => {
            const side = j % 2 === 0 ? -1 : 1;
            const pos = curve.getPointAt(0.22 + j * 0.085);
            pos.x += side * 12;
            pos.y -= 9;
            return <Leaf key={j} point={pos} side={side} index={j} />;
          })}
        </group>
      ))}
    </group>
  );
}
