import { useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { RepeatWrapping } from "three";
import { HangingPlant } from "./Plant";
import { focalLength, referenceHeight, referenceWidth } from "./scene/calibration";
import { Books, Mug } from "./scene/LeftProps";
import { LinuxCube } from "./scene/LinuxCube";
import { Peripherals } from "./scene/Peripherals";
import { At, Block, Spill } from "./scene/StudioParts";
import { StudioWall } from "./scene/StudioWall";

// The raked front edge passes through the lower border at x ≈ 430 and
// meets the right side at y ≈ 864. Preserve the props' existing support plane.
const surfaceY = -290;
const rake = 0.335;
const depth = 1560;
const width = 5200;

// A small repeating satin grain modulates the real reflection pass.
function satinGrain() {
  const tile = document.createElement("canvas");
  tile.width = 512;
  tile.height = 256;
  const ctx = tile.getContext("2d");
  let seed = 41;
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.fillStyle = "#eeeeee";
  ctx.fillRect(0, 0, tile.width, tile.height);
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = sample() > 0.5 ? "#ffffff23" : "#462c5a0e";
    ctx.fillRect(sample() * 512, sample() * 256, 2 + sample() * 26, 0.65);
  }
  return tile;
}

// Project contact shadows and the soft spill from the nearby LED edges onto
// the horizontal plane. Width and length are measured in each prop's frame.
const contacts = [
  [82, 817, 314, 1170, "#ff7210", 1.3],
  [319, 830, 123, 1280, "#ff9416", 1.55],
  [490, 811, 85, 1100, "#ff7b08", 1.05],
  [1338, 775, 303, 1160, "#9233ff", 0.85],
  [1610, 775, 187, 1540, "#ff8515", 1.5],
  [875, 785, 1500, 404, null, 1.3, -0.24],
  [191, 837, 248, 207, null, 1.6],
  [1015, 843, 815, 530, null, 1.65, -0.21],
  [1449, 830, 267, 241, null, 1.85],
  [1555, 763, 230, 205, null, 1.25],
  [1058, 864, 694, 119, "#ff6a09", 0.97, -0.21],
];

function Tabletop() {
  const grain = useMemo(satinGrain, []);
  return (
    <group name="Desk">
      <group position={[0, surfaceY, -2420]} rotation-y={rake}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[width, depth]} />
          <MeshReflectorMaterial
            resolution={512}
            blur={[140, 55]}
            mixBlur={0.85}
            mixStrength={2.2}
            color="#30304d"
            metalness={0.43}
            roughness={0.54}
            mirror={0.25}
          >
            <canvasTexture
              attach="map"
              args={[grain]}
              wrapS={RepeatWrapping}
              wrapT={RepeatWrapping}
              repeat={[6, 5]}
            />
          </MeshReflectorMaterial>
        </mesh>
        <Block size={[width, 92, depth + 6]} position-y={-46.5} color="#0d0a14" radius={5} />
        <Block size={[width, 2, 2]} position={[0, -3, depth / 2 + 3]} color="#403451" radius={0.8} />
      </group>
      {/* Only the cropped dark corner at the far left enters the reference. */}
      <Block
        size={[300, 32, 175]}
        position={[-680, -274, -1745]}
        rotation-y={-0.76}
        color="#201c31"
        radius={5}
      />
      {contacts.map(([x, y, w, length, color, strength, rotation]) => {
        const z = ((1 - surfaceY) * focalLength) / (y - referenceHeight / 2);
        const scale = z / focalLength;
        const angle = rotation ?? (color ? Math.atan((referenceWidth / 2 - x) / focalLength) : 0);
        return (
          <Spill
            key={x}
            width={w * scale}
            height={length * scale}
            position={[(x - referenceWidth / 2) * scale, surfaceY + 1, -z]}
            rotation={[-Math.PI / 2, 0, angle]}
            shadow={!color}
            color={color || "#06040a"}
            strength={strength}
          />
        );
      })}
    </group>
  );
}

export function Surroundings() {
  return (
    <group name="StudioEnvironment">
      <StudioWall />
      <Books />
      <At name="Plant" x={113} y={198} depth={-650}>
        <HangingPlant />
      </At>
      <Tabletop />
      <LinuxCube />
      <Mug />
      <Peripherals />
    </group>
  );
}
