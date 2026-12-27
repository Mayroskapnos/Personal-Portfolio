import React, { useCallback } from "react";
import { useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Shape } from "three";
import { monitorMatrix, screenHeight, screenWidth } from "./calibration";

function roundedPanel(margin, radius) {
  const x = screenWidth / 2 + margin;
  const y = screenHeight / 2 + margin;
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, 1.5 * Math.PI);
  return shape;
}

const body = roundedPanel(15, 41);
const trim = roundedPanel(12, 38);
const bezel = roundedPanel(10.8, 37);
const innerRim = roundedPanel(1.7, 28);
const screen = roundedPanel(-0.2, 26);
const extrusion = { depth: 32, bevelSize: 3, bevelThickness: 4, bevelSegments: 4 };

// Broad warm and violet specular bands on the chamfered metal edge.
const vertexShader = `
  varying vec3 local;
  void main() {
    local = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const fragmentShader = `
  varying vec3 local;
  float band(float offset, float width) {
    float d = offset / width;
    return exp2(-d*d);
  }
  void main() {
    float x = local.x / 578.;
    float y = local.y / 363.;
    float z = local.z / 36.;
    float edge = smoothstep(.973, 1., abs(y));
    float lip = band(z - .88, .16);
    vec3 metal = vec3(.092, .074, .146);
    metal += vec3(.20,.26,.41) * band(x - .11, .26);
    metal += vec3(.22,.072,.33) * band(x - .82, .25);
    metal *= .68 + .42 * edge + .48 * lip;

    // Warm shelf reflection across the left chamfer. The darker lower side
    // leads into individual reflected pin lights along the bottom edge.
    float left = smoothstep(.956, .999, -x);
    float key = band(y - .52, .69) + .38 * band(y - .09, .12);
    float gap = 1. - .76 * band(y + .83, .14);
    vec3 amber = vec3(1., .49, .04) * (.44 + .65 * key);
    amber += vec3(.49, .33, .13) * band(z - .36, .34) * key;
    amber *= (.74 + .28 * lip + .2 * band(z - .33, .41)) * gap;
    metal = mix(metal, amber, left);
    float lower = smoothstep(.946, .986, -y);
    float warm = band(x + .91, .062) + .68 * band(x + .74, .034);
    float pins = band(x + .914, .036) + band(x + .736, .022);
    metal += lower * vec3(1.,.42,.025) * (warm + .78 * band(x - .971, .044));
    metal += lower * vec3(1.,.8,.34) * pins * (.45 + band(z - .72, .29));
    metal += lower * vec3(.64,.13,.86) * band(x - .806, .073);
    metal += lower * vec3(.38,.47,.72) * band(x - .088, .15);
    gl_FragColor = vec4(metal, 1.);
  }
`;

// Most of the extruded case is behind the front bezel from the calibrated
// viewpoint. Carry its strip reflections onto the exposed metal, stopping
// short of the screen. These values enter the linear PBR lighting pass.
function bezelReflections(shader) {
  shader.vertexShader =
    "varying vec2 rim;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nrim = position.xy / vec2(571., 356.);",
    );
  shader.fragmentShader =
    "varying vec2 rim;\n" +
    shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
     float bottom = smoothstep(.968, 1., -rim.y);
     float rightEdge = smoothstep(.977, 1., rim.x);
     vec3 dist = (rim.xxx - vec3(-.931, -.755, .817)) / vec3(.034, .023, .074);
     vec3 bands = exp2(-dist * dist);
     vec3 amber = vec3(1., .215, .014);
     vec3 violet = vec3(.32, .044, .84);
     totalEmissiveRadiance += bottom * (
       amber * (bands.x + bands.y) * (.44 + 2.4 * bottom)
       + violet * bands.z * .72 + vec3(.038, .052, .125));
     totalEmissiveRadiance += rightEdge * (
       violet * (.055 + .23 * smoothstep(.34, 1., rim.y))
       + amber * .72 * smoothstep(.72, .99, -rim.y));`,
    );
}

export function Monitor({ children }) {
  const invalidate = useThree((state) => state.invalidate);
  const onMount = useCallback(
    (element) => {
      if (element) invalidate();
    },
    [invalidate],
  );
  return (
    <group matrix={monitorMatrix} matrixAutoUpdate={false}>
      <mesh position={[-4, -4, -39]}>
        <extrudeGeometry args={[body, extrusion]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      <mesh position-z={-2.8}>
        <shapeGeometry args={[trim]} />
        <meshStandardMaterial color="#b4a1dd" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position-z={-2}>
        <shapeGeometry args={[bezel]} />
        <meshStandardMaterial
          color="#251e35"
          metalness={0.45}
          roughness={0.32}
          onBeforeCompile={bezelReflections}
        />
      </mesh>
      <mesh position-z={-1}>
        <shapeGeometry args={[innerRim]} />
        <meshStandardMaterial color="#766496" metalness={0.55} roughness={0.4} />
      </mesh>
      <Html
        ref={onMount}
        transform
        distanceFactor={200}
        occlude="blending"
        geometry={<shapeGeometry args={[screen]} />}
        zIndexRange={[20, 0]}
        style={{ width: 2 * screenWidth, height: 2 * screenHeight, borderRadius: 52, overflow: "hidden" }}
      >
        {children}
      </Html>
    </group>
  );
}
