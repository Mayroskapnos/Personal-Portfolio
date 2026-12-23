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
  void main() {
    float x = local.x / 574.;
    float y = local.y / 358.;
    float warm = smoothstep(.57, 1., -x);
    float bottom = smoothstep(.95, 1., -y);
    float glint = pow(max(0., cos(x * 4.7 - 1.2)), 18.);
    vec3 base = mix(vec3(.12,.11,.21), vec3(.51,.16,.76), smoothstep(.1,1.,x));
    base += vec3(.35,.47,.68) * glint;
    base = mix(base, vec3(1.,.51,.045), warm);
    base += vec3(.45,.32,.11) * warm * pow(max(0.,cos(y * 6.)),4.);
    base += vec3(.16,.09,.26) * bottom;
    base += vec3(1.,.32,0.) * bottom * smoothstep(.76,1.,x);
    gl_FragColor = vec4(base * (.97 + .18 * sin(local.z * .24)), 1.);
  }
`;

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
        <meshStandardMaterial color="#251e35" metalness={0.45} roughness={0.32} />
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
