import { createRobotMotion } from "./robotMotion";

function advance(motion, seconds, fps = 60) {
  let pose;
  for (let frame = 0; frame < Math.round(seconds * fps); frame++) {
    pose = motion.step(1 / fps);
  }
  return pose;
}

function gazeAt(fps, direction) {
  const motion = createRobotMotion(() => 0.5);
  motion.track(direction, direction);
  return advance(motion, 0.3, fps);
}

test("head and eyes follow both axes with bounded, frame-rate independent damping", () => {
  const left = gazeAt(60, -1);
  const right = gazeAt(60, 1);
  const fast = gazeAt(120, 1);
  const beyond = gazeAt(60, 8);
  for (const key of ["yaw", "pitch", "eyeX", "eyeY"]) {
    expect(left[key] * right[key]).toBeLessThan(0);
    expect(fast[key]).toBeCloseTo(right[key], 3);
    expect(beyond[key]).toBeCloseTo(right[key], 4);
  }
  expect(Math.abs(right.yaw)).toBeLessThanOrEqual(0.08);
  expect(Math.abs(right.pitch)).toBeLessThanOrEqual(0.05);
});

test("releasing the cursor eases back instead of snapping", () => {
  const motion = createRobotMotion(() => 0.5);
  motion.track(1, 0);
  const yaw = Math.abs(advance(motion, 0.3).yaw);
  motion.release();
  const next = Math.abs(motion.step(1 / 60).yaw);
  expect(next).toBeGreaterThan(0);
  expect(next).toBeLessThan(yaw);
  expect(Math.abs(advance(motion, 1.5).yaw)).toBeLessThan(0.003);

  motion.track(-1, 1);
  const resting = advance(motion, 2.8);
  expect(resting).toMatchObject({ active: false, yaw: 0, eyeX: 0, eyeY: 0 });
  expect(resting.wakeIn).toBeGreaterThan(0);
});

test("a repeated click cannot restart the greeting, and reset restores the neutral pose", () => {
  const motion = createRobotMotion(() => 0.5);
  expect(motion.react()).toBe(true);
  expect(advance(motion, 0.3).reacting).toBe(true);
  expect(motion.react()).toBe(false);
  expect(advance(motion, 1.5).reacting).toBe(false);
  expect(motion.react()).toBe(true);
  motion.track(-1, 1);
  advance(motion, 0.25);
  motion.reset();
  expect(motion.step(0)).toMatchObject({
    yaw: 0,
    pitch: 0,
    roll: 0,
    lift: 0,
    eyeX: 0,
    eyeY: 0,
    eyeScale: 1,
    reacting: false,
  });
});

test("a slow frame spanning the blink still shows the closed eyes once", () => {
  const motion = createRobotMotion(() => 0);
  motion.step(3.8);
  expect(motion.step(0.25).eyeScale).toBeCloseTo(0.12);
  expect(motion.step(0.25).eyeScale).toBe(1);
});

test("an idle blink closes and reopens, with quiet intervals between motions", () => {
  const motion = createRobotMotion(() => 0.5);
  let blink = false;
  let reopened = false;
  let resting = false;
  let moved = false;
  for (let i = 0; i < 12 * 60; i++) {
    const pose = motion.step(1 / 60);
    if (pose.eyeScale < 0.5) blink = true;
    if (blink && pose.eyeScale > 0.99) reopened = true;
    if (Math.abs(pose.lift) > 0.01) moved = true;
    if (!pose.active) resting = true;
  }
  expect({ blink, reopened, moved, resting }).toEqual({
    blink: true,
    reopened: true,
    moved: true,
    resting: true,
  });
});
