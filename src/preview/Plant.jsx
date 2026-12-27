import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  CatmullRomCurve3,
  Color,
  DataTexture,
  DoubleSide,
  Euler,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { focalLength } from "./scene/calibration";
import { useStudioFinish } from "./scene/StudioFinish";

// Branch control points use the same picture coordinates as the plant anchor.
// The last component brings the trailing stems forward over the shelf.
const vines = [
  [
    [100, 138, 12],
    [59, 78, 13],
    [14, 93, 26],
    [-7, 173, 32],
    [-8, 262, 38],
  ],
  [
    [100, 139, 18],
    [68, 87, 30],
    [40, 125, 68],
    [31, 220, 94],
    [23, 286, 86],
  ],
  [
    [107, 134, 20],
    [117, 65, 17],
    [153, 32, -4],
    [223, 7, -13],
  ],
  [
    [109, 133, 16],
    [132, 97, 32],
    [150, 135, 85],
    [155, 227, 98],
    [129, 301, 110],
    [71, 388, 108],
  ],
  [
    [120, 133, 8],
    [164, 77, 21],
    [194, 89, 47],
    [206, 164, 63],
  ],
  [
    [110, 142, 0],
    [88, 98, 6],
    [70, 38, 29],
    [80, -26, 13],
  ],
  [
    [117, 125, 12],
    [110, 49, 7],
    [134, -13, -12],
  ],
  [
    [121, 142, 20],
    [107, 111, 70],
    [92, 178, 87],
    [140, 238, 92],
    [120, 290, 98],
  ],
].map(
  (points) =>
    new CatmullRomCurve3(
      points.map(
        ([x, y, z]) =>
          new Vector3(x - 113 + ((836 - x) * z) / focalLength, 198 - y - ((470.5 - y) * z) / focalLength, z),
      ),
    ),
);

const pot = [
  [0, -6],
  [44, -6],
  [49, -4],
  [52, 4],
  [64, 65],
  [65, 72],
  [63, 74],
  [60, 73],
  [58, 65],
  [0, 64],
].map(([r, y]) => new Vector2(r, y));

// A curved heart-shaped blade with two rolled lobes and a raised central vein.
// Share this mesh across the entire plant, including the small terminal leaves.
function leafSurface() {
  const positions = [],
    normals = [],
    uv = [],
    colors = [],
    indices = [];
  const widths = [0.18, 0.74, 0.98, 1, 0.94, 0.81, 0.66, 0.49, 0.32, 0.17, 0.012];
  const across = [-1, -0.65, -0.1, 0, 0.1, 0.65, 1];
  widths.forEach((width, row) => {
    const t = row / (widths.length - 1);
    across.forEach((u, col) => {
      const lobe = Math.sin(Math.abs(u) * Math.PI) * Math.max(0, 1 - t * 3);
      positions.push(
        17 * width * u + 2.5 * t * t,
        -45 * t + 5 * lobe,
        width * (5.5 - Math.abs(u) * 5 + (u === 0 ? 1 : 0)) - 8 * t ** 3,
      );
      // Shade the uninterrupted curve through the fold rather than the
      // individual facets of the low-poly outline.
      const normal = new Vector3(0.52 * u, 0.23 * Math.cos(t * Math.PI) - 0.31 * t * t, 1).normalize();
      normals.push(normal.x, normal.y, normal.z);
      uv.push(0.5 + u * 0.5, t);
      const shade = u === 0 ? 1.21 : 0.83 + 0.13 * u + Math.sin(t * Math.PI) * 0.16;
      colors.push(shade, shade, shade);
      if (row && col) {
        const d = row * across.length + col;
        const b = d - across.length;
        indices.push(b - 1, d - 1, b, d - 1, d, b);
      }
    });
  });
  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    normals: new Float32Array(normals),
    uv: new Float32Array(uv),
    indices,
  };
}

// One linear data map for all blades. Red carries raised veins and green
// controls the broader satin-to-waxy change across each leaf.
function veinMap() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const t = (row + 0.5) / size;
      const u = Math.abs(((col + 0.5) / size) * 2 - 1);
      const rib = Math.exp(-650 * u * u);
      const branch = Math.sin(Math.PI * (t * 5 - 0.77 * u + 0.19 * u * u));
      const veins = (1 - u) * Math.exp(-19 * branch * branch);
      const offset = (row * size + col) * 4;
      data[offset] = 78 + 122 * rib + 52 * veins;
      data[offset + 1] = 169 + 54 * u + 22 * veins;
      data[offset + 3] = 255;
    }
  }
  const map = new DataTexture(data, size, size);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

const blade = leafSurface();
const foliage = vines.flatMap((curve, branch) => {
  const count = [7, 9, 7, 12, 6, 6, 5, 6][branch];
  return Array.from({ length: count }, (_, i) => {
    const t = 0.14 + (0.855 * i) / (count - 1);
    const point = curve.getPointAt(t);
    const side = (branch + i) % 2 ? 1 : -1;
    const seed = i * 7.72 + branch * 3.19;
    const scale = (1.03 + 0.21 * Math.sin(seed)) * (1 - 0.46 * t ** 2);
    const low = Math.max(0, Math.min(1, (55 - point.y) / 180));
    const tilt = side * (0.81 + 0.6 * Math.cos(seed * 1.4));
    const matrix = new Matrix4()
      .makeRotationFromEuler(new Euler(0.45 * Math.sin(seed * 2.6), 0.69 * Math.cos(seed * 1.7), tilt))
      .scale(new Vector3(scale * (1.05 + 0.19 * Math.cos(seed)), scale, scale))
      .setPosition(point);
    const color = new Color(["#346532", "#296334", "#567d31", "#367432"][i % 4]);
    color.lerp(new Color("#bc8925"), low ** 1.6 * (0.39 + 0.24 * Math.sin(seed)));
    return { matrix, color };
  });
});

export function HangingPlant() {
  const envMap = useStudioFinish();
  const veins = useMemo(veinMap, []);
  const leaves = useRef();
  const stems = useMemo(() => {
    const parts = vines.map((curve) => new TubeGeometry(curve, 32, 1.3, 5, false));
    const geometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    return geometry;
  }, []);
  useEffect(
    () => () => {
      stems.dispose();
      veins.dispose();
    },
    [stems, veins],
  );
  useLayoutEffect(() => {
    foliage.forEach(({ matrix, color }, i) => {
      leaves.current.setMatrixAt(i, matrix);
      leaves.current.setColorAt(i, color);
    });
    leaves.current.instanceMatrix.needsUpdate = true;
    leaves.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group name="HangingPlant">
      <mesh position-x={15}>
        <latheGeometry args={[pot, 40]} />
        <meshStandardMaterial
          color="#34252c"
          metalness={0.05}
          roughness={0.3}
          envMap={envMap}
          envMapIntensity={0.48}
        />
      </mesh>
      <mesh geometry={stems}>
        <meshStandardMaterial color="#85602d" roughness={0.64} envMap={envMap} envMapIntensity={0.32} />
      </mesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, foliage.length]}>
        <bufferGeometry
          onUpdate={(geometry) => {
            geometry.setIndex(blade.indices);
          }}
        >
          <bufferAttribute attach="attributes-position" args={[blade.positions, 3]} />
          <bufferAttribute attach="attributes-normal" args={[blade.normals, 3]} />
          <bufferAttribute attach="attributes-uv" args={[blade.uv, 2]} />
          <bufferAttribute attach="attributes-color" args={[blade.colors, 3]} />
        </bufferGeometry>
        <meshStandardMaterial
          vertexColors
          side={DoubleSide}
          roughness={0.51}
          roughnessMap={veins}
          bumpMap={veins}
          bumpScale={0.55}
          envMap={envMap}
          envMapIntensity={0.47}
        />
      </instancedMesh>
    </group>
  );
}
