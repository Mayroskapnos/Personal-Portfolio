import React, { useEffect, useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Surroundings } from "../Surroundings";
import { pixel, verticalFov } from "./calibration";
import { Monitor } from "./Monitor";
import { SeatedRobot } from "./SeatedRobot";

function CameraRig({ onFailure }) {
  const { camera, gl, size, invalidate } = useThree();

  useLayoutEffect(() => {
    camera.fov = verticalFov(size.width, size.height);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLoss = (event) => {
      event.preventDefault();
      onFailure?.();
    };
    canvas.addEventListener("webglcontextlost", handleLoss);
    return () => canvas.removeEventListener("webglcontextlost", handleLoss);
  }, [gl, onFailure]);
  return null;
}

function Lighting() {
  return (
    <>
      <hemisphereLight args={["#dddcff", "#705072", 0.85]} />
      <directionalLight position={[-6, 8, 4]} color="#ffdcc0" intensity={1.35} />
      <directionalLight position={[4, 5, 1]} color="#8f9eff" intensity={1.65} />
      <pointLight position={pixel(215, 475, 390)} color="#ff780c" intensity={290000} />
      <pointLight position={pixel(1450, 390, 40)} color="#a52bff" intensity={230000} />
      <pointLight position={pixel(535, 782, 420)} color="#ff6109" intensity={43000} />
      <pointLight position={pixel(122, 265, -420)} color="#ff9a32" intensity={153000} distance={780} />
      <pointLight position={pixel(1540, 545, -195)} color="#ff7c15" intensity={88000} distance={530} />
    </>
  );
}

export function DeskScene({ children, onFailure }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 0], near: 10, far: 12000 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.75]}
      frameloop="demand"
      style={{ isolation: "isolate" }}
    >
      <CameraRig onFailure={onFailure} />
      <Lighting />
      <Surroundings />
      <Monitor>{children}</Monitor>
      <SeatedRobot />
    </Canvas>
  );
}
