import { PerspectiveCamera, Vector3 } from "three";
import { verticalFov, monitorMatrix, pixel, screenHeight, screenWidth } from "./calibration";

function project(vector, width, height) {
  const fov = verticalFov(width, height);
  const camera = new PerspectiveCamera(fov, width / height, 10, 12000);
  const p = vector.project(camera);
  return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2];
}

test("the four screen corners stay within eight pixels of the locked frame", () => {
  const corners = [
    [-1, 1, 287, 24],
    [1, 1, 1372, 108],
    [1, -1, 1467, 738],
    [-1, -1, 338, 772],
  ];
  for (const [sx, sy, x, y] of corners) {
    const point = new Vector3((sx * screenWidth) / 2, (sy * screenHeight) / 2, 0).applyMatrix4(monitorMatrix);
    const [u, v] = project(point, 1672, 941);
    expect(Math.hypot(u - x, v - y)).toBeLessThan(8);
  }
});

test.each([
  [390, 844],
  [1672, 941],
  [2200, 940],
])("contains the reference frame at %i × %i", (width, height) => {
  for (const [x, y, depth] of [
    [0, 0, -650],
    [1672, 941, 435],
  ]) {
    const [u, v] = project(new Vector3(...pixel(x, y, depth)), width, height);
    expect(u).toBeGreaterThanOrEqual(-0.001);
    expect(u).toBeLessThanOrEqual(width + 0.001);
    expect(v).toBeGreaterThanOrEqual(-0.001);
    expect(v).toBeLessThanOrEqual(height + 0.001);
  }
});
