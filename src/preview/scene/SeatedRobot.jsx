import React from "react";
import { RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Matrix4, Quaternion, Vector3 } from "three";
import { focalLength, pixel } from "./calibration";

const shell = "#e6e2f5";
const joint = "#211c32";
const ember = "#ff790b";
const halfPi = Math.PI / 2;

// Keep each assembly at its projected reference size as it comes forward
// from the screen. Its parts remain ordinary, locally articulated meshes.
function Anchor({ x, y, depth, children, ...props }) {
  return (
    <group position={pixel(x, y, depth)} scale={1 - depth / focalLength} {...props}>
      {children}
    </group>
  );
}

function Casing({ size, radius, color = shell, ...props }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={3} bevelSegments={3} {...props}>
      <meshStandardMaterial color={color} metalness={0.28} roughness={0.31} />
    </RoundedBox>
  );
}

function Ball({ radius, color = joint, ...props }) {
  return (
    <mesh {...props}>
      <sphereGeometry args={[radius, 24, 16]} />
      <meshStandardMaterial color={color} roughness={0.32} metalness={0.45} />
    </mesh>
  );
}

function Link({ start, end, radius, color = shell }) {
  const a = new Vector3(...pixel(...start));
  const b = new Vector3(...pixel(...end));
  const axis = b.clone().sub(a);
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.clone().normalize());
  return (
    <mesh position={a.lerp(b, 0.5)} quaternion={rotation}>
      <capsuleGeometry args={[radius, axis.length(), 6, 24]} />
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.3} />
    </mesh>
  );
}

function Mark({ color, ...props }) {
  const bar = (x, y, width, height, angle = 0) => (
    <mesh position={[x, y, 0]} rotation-z={angle}>
      <boxGeometry args={[width, height, 0.4]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
  return (
    <group {...props}>
      {bar(-9, 0, 2.4, 14, -0.36)}
      {bar(-4, 0, 2.4, 14, 0.36)}
      {bar(-6.5, -2, 6, 2)}
      <mesh position-x={6.5} rotation-z={0.72}>
        <torusGeometry args={[5.9, 1.15, 6, 28, 5.55]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {bar(10, -0.4, 6.4, 2.2)}
      {bar(12.2, -2, 2.1, 4)}
    </group>
  );
}

function Neon({ radius, arc = Math.PI * 2, ...props }) {
  return (
    <group {...props}>
      {[9, 5, 3].map((width) => (
        <mesh key={width}>
          <torusGeometry args={[radius, width, 8, 36, arc]} />
          <meshBasicMaterial
            color={ember}
            transparent
            opacity={1 / width}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh>
        <torusGeometry args={[radius, 2.1, 10, 36, arc]} />
        <meshBasicMaterial color="#fff4cc" toneMapped={false} />
      </mesh>
      {arc === Math.PI &&
        [-radius, radius].map((x) => (
          <mesh key={x} position-x={x}>
            <sphereGeometry args={[2.1, 10, 8]} />
            <meshBasicMaterial color="#fff4cc" toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
}

function Head() {
  return (
    <Anchor x={1076} y={337} depth={178} rotation={[0.22, -0.53, 0.13]}>
      <Casing size={[154, 131, 126]} radius={43} />
      <group rotation-z={0.07} position-y={-3}>
        <Casing size={[121, 93, 56]} radius={27} color="#975430" position-z={43} />
        <RoundedBox args={[118, 90, 54]} radius={26} position-z={46} smoothness={5}>
          <meshStandardMaterial color="#0a0710" metalness={0.78} roughness={0.66} />
        </RoundedBox>
        <Neon radius={10} arc={Math.PI} position={[-23, -8, 74]} />
        <Neon radius={10} arc={Math.PI} position={[23, -8, 74]} />
      </group>
      <group position={[79, -3, 5]} rotation-y={halfPi}>
        <mesh rotation-x={halfPi}>
          <cylinderGeometry args={[28, 32, 21, 40]} />
          <meshStandardMaterial color={joint} roughness={0.28} metalness={0.5} />
        </mesh>
        <Neon radius={22} position-z={11} />
      </group>
    </Anchor>
  );
}

function Leg({ x, depth }) {
  return (
    <>
      <Link start={[x + 29, 490, 114]} end={[x, 495, depth]} radius={17} color={joint} />
      <Link start={[x, 497, depth]} end={[x - 17, 536, depth + 12]} radius={18.5} />
      <Anchor x={x - 21} y={551} depth={depth + 21} rotation={[0.25, -0.5, -0.38]}>
        <Casing size={[43, 26, 55]} radius={12} color={joint} />
        <Casing size={[44, 9, 55]} radius={4} color="#100e17" position-y={-9} />
      </Anchor>
    </>
  );
}

const laptopTilt = new Matrix4().makeShear(0.055, 0, -0.4, 0.32, 0, 0);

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

function Laptop() {
  return (
    <>
      <Anchor x={1045} y={478} depth={231}>
        <Casing size={[132, 8, 62]} radius={3} color="#544661" />
      </Anchor>
      <Anchor x={998} y={441} depth={273}>
        <group matrix={laptopTilt} matrixAutoUpdate={false}>
          <Casing size={[103, 78, 6]} radius={2.8} color="#514159" />
          <Mark position-z={3.5} color="#f0d8e1" scale={0.84} />
        </group>
      </Anchor>
    </>
  );
}

export function SeatedRobot() {
  return (
    <group>
      <pointLight position={pixel(959, 337, 324)} color="#ff9141" intensity={52000} />
      <pointLight position={pixel(1160, 275, 299)} color="#949aff" intensity={33000} />
      <Anchor x={1016} y={499} depth={40} rotation-z={-0.012}>
        <Casing size={[413, 20, 51]} radius={4} color="#31263c" />
        <mesh position={[0, 9.5, 24]}>
          <boxGeometry args={[410, 1.4, 2]} />
          <meshBasicMaterial color="#c984ff" toneMapped={false} />
        </mesh>
      </Anchor>
      <LedgeLight x={810} y={504} color={[1, 0.43, 0.05]} width={26} />
      <LedgeLight x={1190} y={498} color={[0.78, 0.14, 1]} width={67} />
      <Anchor x={1092} y={444} depth={108} rotation={[0, -0.38, 0]}>
        <Ball radius={26} position-y={44} />
        <Casing size={[86, 80, 72]} radius={26} />
        <Mark position={[0, 8, 36.5]} color="#190f16" />
        <Ball radius={19} position={[-42, 17, 0]} />
        <Ball radius={20} position={[44, 17, 0]} />
      </Anchor>
      <Head />
      <Link start={[1137, 429, 135]} end={[1146, 457, 159]} radius={12} />
      <Anchor x={1144} y={458} depth={163}>
        <Ball radius={16} />
      </Anchor>
      <Link start={[1135, 462, 178]} end={[1107, 466, 215]} radius={14} />
      <Anchor x={1096} y={466} depth={225}>
        <Ball radius={13} />
      </Anchor>
      {[0, 1, 2].map((i) => (
        <Link
          key={i}
          start={[1091 + i * 5, 461 + i * 2, 238]}
          end={[1077 + i * 6, 470 + i * 2, 243]}
          radius={3}
          color={joint}
        />
      ))}
      <Leg x={1019} depth={161} />
      <Leg x={1075} depth={176} />
      <Laptop />
    </group>
  );
}
