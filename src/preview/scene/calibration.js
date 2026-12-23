import { Matrix4, Vector3 } from "three";

export const referenceWidth = 1672;
export const referenceHeight = 941;
export const focalLength = 2450;

export function verticalFov(width, height) {
  const scale = Math.min(width / referenceWidth, height / referenceHeight);
  return (2 * Math.atan(height / (2 * focalLength * scale)) * 180) / Math.PI;
}

// Coordinates in the reference frame. Positive depth brings a prop toward
// the camera while keeping its projected anchor fixed.
export function pixel(x, y, depthOffset = 0) {
  const scale = 1 - depthOffset / focalLength;
  return [(x - referenceWidth / 2) * scale, (referenceHeight / 2 - y) * scale, depthOffset - focalLength];
}

export const screenWidth = 1120;
export const screenHeight = 690;

// Back-project the four bezel tangents (288,24), (1373,105), (1463,737),
// (335,772). The artwork has slight shear, so retain its full planar basis
// instead of approximating the corners with independent Euler rotations.
const right = new Vector3(1110.85, -14.076, -415.916).divideScalar(screenWidth);
const up = new Vector3(-68.906, 688.089, -120.958).divideScalar(screenHeight);
const normal = new Vector3().crossVectors(right, up).normalize();
export const monitorMatrix = new Matrix4()
  .makeBasis(right, up, normal)
  .setPosition(74.865, 68.54, -focalLength);
