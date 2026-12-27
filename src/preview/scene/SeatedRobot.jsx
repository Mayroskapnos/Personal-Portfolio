import React from "react";
import { RoundedBox, useGLTF } from "@react-three/drei";
import { AdditiveBlending } from "three";
import { focalLength, pixel } from "./calibration";
import { useRobotMotion } from "./useRobotMotion";

function Anchor({ x, y, depth, children, ...props }) {
  return (
    <group position={pixel(x, y, depth)} scale={1 - depth / focalLength} {...props}>
      {children}
    </group>
  );
}

function LedgeLight({ x, y, color, width }) {
  return (
    <Anchor x={x} y={y} depth={78}>
      <mesh>
        <planeGeometry args={[width, 2.5]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh position-z={1}>
        <planeGeometry args={[width + 90, 48]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          uniforms={{ tint: { value: color } }}
          vertexShader={`varying vec2 p;
            void main() {
              p = uv * 2.0 - 1.0;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }`}
          fragmentShader={`varying vec2 p;
            uniform vec3 tint;
            void main() {
              float halo = exp(-4. * dot(p, p)) + exp(-5. * p.x*p.x - 55. * p.y*p.y);
              gl_FragColor = vec4(tint, min(halo, 1.));
            }`}
        />
      </mesh>
    </Anchor>
  );
}

export function SeatedRobot() {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/desk-robot/seated-ag.glb`, false, false);
  const model = useRobotMotion(scene);
  return (
    <group>
      <pointLight position={pixel(918, 302, 328)} color="#ff9949" intensity={106000} distance={570} />
      <pointLight position={pixel(1167, 273, 251)} color="#8fa9ff" intensity={33500} distance={475} />
      <Anchor x={1016} y={499} depth={40} rotation-z={-0.012}>
        <RoundedBox args={[413, 20, 51]} radius={4} smoothness={3} bevelSegments={3}>
          <meshStandardMaterial color="#31263c" metalness={0.28} roughness={0.31} />
        </RoundedBox>
        <mesh position={[0, 9.5, 24]}>
          <boxGeometry args={[410, 1.4, 2]} />
          <meshBasicMaterial color="#c984ff" toneMapped={false} />
        </mesh>
      </Anchor>
      <LedgeLight x={810} y={504} color={[1, 0.43, 0.05]} width={26} />
      <LedgeLight x={1190} y={498} color={[0.78, 0.14, 1]} width={67} />
      {/* The GLB is in metres. Its seat origin is shared by the robot and laptop. */}
      <primitive object={model} position={pixel(1080, 490, 100)} scale={1000} dispose={null} />
    </group>
  );
}
