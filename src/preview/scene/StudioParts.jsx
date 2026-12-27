import { useMemo } from "react";
import { extend } from "@react-three/fiber";
import { AdditiveBlending, Color, NormalBlending, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { focalLength, pixel } from "./calibration";
import { useStudioFinish } from "./StudioFinish";

extend({ StudioBevel: RoundedBoxGeometry });

// Keep each assembly in local units corresponding to pixels at its anchor.
export function At({ x, y, depth, ...props }) {
  return <group position={pixel(x, y, depth)} scale={1 - depth / focalLength} {...props} />;
}

export function Block({
  size,
  color,
  radius = 4,
  lit = false,
  roughness = 0.48,
  metalness = 0.28,
  envMapIntensity = 0.24,
  map,
  ...props
}) {
  const envMap = useStudioFinish();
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
        <meshStandardMaterial
          color={color}
          metalness={metalness}
          roughness={roughness}
          envMap={envMap}
          envMapIntensity={envMapIntensity}
          map={map}
        />
      )}
    </mesh>
  );
}

const vertexShader = `
  varying vec2 offset;
  varying float edgeDistance;
  uniform vec3 boundary;
  void main() {
    offset = 2. * uv - 1.;
    vec3 surface = (modelMatrix * vec4(position, 1.)).xyz;
    edgeDistance = dot(vec3(surface.xz, 1.), boundary);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;
const fragmentShader = `
  varying vec2 offset;
  varying float edgeDistance;
  uniform vec3 tint;
  uniform float strength;
  uniform float footprint;
  uniform float softness;
  uniform float core;
  uniform float streak;
  void main() {
    vec2 p = abs(offset);
    float radius = mix(length(p), max(p.x, p.y), footprint);
    float falloff = max(0., 1. - radius);
    float feather = 1. - smoothstep(core, 1., radius);
    float intensity = mix(falloff * falloff, feather, softness);
    // Narrow, brushed reflection along the length of a practical light.
    // Retain a smooth skirt around its core on the satin tabletop.
    if (streak > 0.) {
      float ripple = sin(offset.y * 119.) * sin(offset.y * 53. + offset.x * 7.);
      float ridge = exp2(-37. * p.x * p.x) * (1. - smoothstep(.08, 1., p.y));
      intensity = (intensity + streak * ridge) * (.965 + .055 * ripple);
    }
    gl_FragColor = vec4(tint, min(1., strength * intensity) * smoothstep(0., 18., edgeDistance));
    #include <colorspace_fragment>
  }`;

// Depth-tested contact shadows and light falloff share a single shader and
// require no per-object textures or additional scene lights.
export function Spill({
  width,
  height,
  color,
  strength = 1,
  shadow = false,
  footprint = 0,
  softness = shadow ? 1 : 0,
  core = 0,
  streak = 0,
  boundary,
  ...props
}) {
  const uniforms = useMemo(
    () => ({
      tint: { value: new Color(color) },
      strength: { value: strength },
      footprint: { value: footprint },
      softness: { value: softness },
      core: { value: core },
      streak: { value: streak },
      boundary: { value: boundary || [0, 0, 20] },
    }),
    [color, strength, footprint, softness, core, streak, boundary],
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
      <Block size={[width, 32, 220]} color="#35283f" radius={3} metalness={0.37} roughness={0.35} />
      <Block
        size={[width - 4, 176, 199]}
        color="#322439"
        position={[0, -102, 3]}
        metalness={0.09}
        roughness={0.64}
      />
      <Block size={[width, 3, 5]} radius={1} position={[0, 15, 110]} color={hue} lit />
      <Spill
        width={width * 1.35}
        height={59}
        color={hue}
        strength={0.77}
        softness={0.64}
        position={[0, 14, 113]}
      />
    </group>
  );
}
