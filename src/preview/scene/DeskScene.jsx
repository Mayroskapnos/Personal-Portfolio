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
      <hemisphereLight args={["#cddaff", "#865866", 0.79]} />
      <directionalLight position={[-7, 6, 4]} color="#ffbf8b" intensity={1.37} />
      <directionalLight position={[4, 6, 1]} color="#8cafff" intensity={1.58} />
      {/* Keep the practical lights local. The mug and bookcase are nearly a
          thousand scene units apart in depth despite overlapping on screen. */}
      <pointLight position={pixel(41, 701, 414)} color="#ff861b" intensity={56000} distance={530} />
      <pointLight position={pixel(348, 546, -438)} color="#ff791c" intensity={149000} distance={595} />
      <pointLight position={pixel(147, 264, -425)} color="#ff9932" intensity={135000} distance={755} />
      <pointLight position={pixel(1328, 351, 30)} color="#ae36ff" intensity={178000} distance={835} />
      <pointLight position={pixel(1486, 570, -260)} color="#ff7c1d" intensity={151000} distance={580} />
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
