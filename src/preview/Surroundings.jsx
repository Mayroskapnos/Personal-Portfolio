import { useEffect, useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { CanvasTexture, RepeatWrapping } from "three";
import { HangingPlant } from "./Plant";
import { focalLength, referenceHeight, referenceWidth } from "./scene/calibration";
import { Books, Mug } from "./scene/LeftProps";
import { LinuxCube } from "./scene/LinuxCube";
import { Peripherals } from "./scene/Peripherals";
import { StudioFinish, useStudioFinish } from "./scene/StudioFinish";
import { At, Block, Spill } from "./scene/StudioParts";
import { StudioWall } from "./scene/StudioWall";

// The raked front edge passes through the lower border at x ≈ 430 and
// meets the right side at y ≈ 864. Preserve the props' existing support plane.
const surfaceY = -290;
const rake = 0.335;
const depth = 1560;
const width = 5200;
const reflectionBlur = [218, 91];
const deskZ = -2420;
// Signed world-space distance to the front edge prevents the light footprints
// from continuing beyond the physical tabletop into the foreground.
const deskEdge = [-Math.sin(rake), -Math.cos(rake), depth / 2 + deskZ * Math.cos(rake)];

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
  ctx.fillStyle = "#ededed";
  ctx.fillRect(0, 0, tile.width, tile.height);
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = sample() > 0.5 ? "#ffffff60" : "#6e647b1c";
    ctx.fillRect(sample() * 512, sample() * 256, 2 + sample() * 14, 0.8);
  }
  const grain = new CanvasTexture(tile);
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.repeat.set(6, 5);
  return grain;
}

// Project contact shadows and the soft spill from the nearby LED edges onto
// the horizontal plane. Width and length are measured in each prop's frame.
const reflections = [
  // x, y, width, length, tint, diffuse skirt, narrow core
  [88, 817, 366, 1280, "#ff700d", 0.82, 0.38],
  [318, 831, 231, 2360, "#ff9c26", 0.84, 0.74],
  [490, 812, 143, 1800, "#ff8618", 0.53, 0.72],
  [1358, 788, 349, 1560, "#9036ff", 0.58, 0.57],
  [1610, 775, 214, 1620, "#ff9125", 0.84, 0.55],
];
const shadows = [
  // x, y, width, length, rotation, rectangularity, solid contact radius
  [875, 785, 1440, 371, 0.14, 0.72, 0.24],
  [191, 835, 238, 215, 0, 0, 0.37],
  [1015, 842, 795, 526, 0.27, 0.91, 0.58],
  [1449, 829, 276, 244, 0, 0, 0.48],
  [1555, 763, 211, 192, 0, 0.67, 0.32],
];

function DeskSpill({ x, y, w, length, angle = Math.atan((referenceWidth / 2 - x) / focalLength), ...props }) {
  const z = ((1 - surfaceY) * focalLength) / (y - referenceHeight / 2);
  const scale = z / focalLength;
  return (
    <Spill
      width={w * scale}
      height={length * scale}
      position={[(x - referenceWidth / 2) * scale, surfaceY + 1, -z]}
      rotation={[-Math.PI / 2, 0, angle]}
      boundary={deskEdge}
      {...props}
    />
  );
}

function Tabletop() {
  const grain = useMemo(satinGrain, []);
  const envMap = useStudioFinish();
  useEffect(() => () => grain.dispose(), [grain]);
  return (
    <group name="Desk">
      <group position={[0, surfaceY, deskZ]} rotation-y={rake}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[width, depth]} />
          <MeshReflectorMaterial
            resolution={512}
            blur={reflectionBlur}
            mixBlur={1.54}
            mixStrength={3.1}
            color="#292840"
            metalness={0.27}
            roughness={0.51}
            mirror={0.29}
            envMap={envMap}
            envMapIntensity={0.135}
            map={grain}
            bumpMap={grain}
            bumpScale={0.038}
          />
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
      {reflections.map(([x, y, w, length, color, strength, streak]) => (
        <DeskSpill key={x} {...{ x, y, w, length, color, strength, streak }} softness={0.63} />
      ))}
      {shadows.map(([x, y, w, length, angle, footprint, core]) => (
        <DeskSpill
          key={x}
          {...{ x, y, w, length, angle, footprint, core }}
          shadow
          color="#05040a"
          strength={0.96}
          renderOrder={1}
        />
      ))}
      {/* The forward-facing keyboard strip illuminates its own shadow. */}
      <DeskSpill
        x={1177}
        y={865}
        w={783}
        length={447}
        angle={0.27}
        footprint={0.36}
        color="#ff741e"
        strength={0.92}
        softness={0.86}
        renderOrder={2}
      />
    </group>
  );
}

export function Surroundings() {
  return (
    <StudioFinish>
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
    </StudioFinish>
  );
}
