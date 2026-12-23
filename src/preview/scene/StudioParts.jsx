import { useMemo } from "react";
import { extend } from "@react-three/fiber";
import { AdditiveBlending, Color, NormalBlending, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { focalLength, pixel } from "./calibration";

extend({ StudioBevel: RoundedBoxGeometry });

// Keep each assembly in local units corresponding to pixels at its anchor.
export function At({ x, y, depth, ...props }) {
  return <group position={pixel(x, y, depth)} scale={1 - depth / focalLength} {...props} />;
}

export function Block({ size, color, radius = 4, lit = false, ...props }) {
  // One subdivision around a fillet is enough for the narrow shelf edges.
  return (
    <mesh {...props}>
      {lit || !radius ? (
        <boxGeometry args={size} />
      ) : (
        <studioBevel args={[...size, 1, Math.min(radius, Math.min(...size) / 2)]} />
      )}
      {lit ? (
        <meshBasicMaterial color={color} toneMapped={false} />
      ) : (
        <meshStandardMaterial color={color} metalness={0.28} roughness={0.48} />
      )}
    </mesh>
  );
}

const vertexShader = `
  varying vec2 offset;
  void main() {
    offset = 2. * uv - 1.;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;
const fragmentShader = `
  varying vec2 offset;
  uniform vec3 tint;
  uniform float strength;
  void main() {
    float falloff = max(0., 1. - length(offset));
    gl_FragColor = vec4(tint, min(1., strength * falloff * falloff));
    #include <colorspace_fragment>
  }`;

// Depth-tested contact shadows and light falloff share a single shader and
// require no per-object textures or additional scene lights.
export function Spill({ width, height, color, strength = 1, shadow = false, ...props }) {
  const uniforms = useMemo(
    () => ({
      tint: { value: new Color(color) },
      strength: { value: strength },
    }),
    [color, strength],
  );
  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        toneMapped={false}
        blending={shadow ? NormalBlending : AdditiveBlending}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}

export function Decal({ width, height, draw, ...props }) {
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

export function Shelf({ width, hue, ...props }) {
  return (
    <group {...props}>
      <Block size={[width, 32, 220]} color="#281c31" radius={3} />
      <Block size={[width - 4, 176, 199]} color="#211525" position={[0, -102, 3]} />
      <Block size={[width, 3, 5]} radius={1} position={[0, 15, 110]} color={hue} lit />
      <Spill width={width * 1.35} height={59} color={hue} strength={0.75} position={[0, 14, 113]} />
    </group>
  );
}
