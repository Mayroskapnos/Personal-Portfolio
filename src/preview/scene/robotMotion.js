// Seconds, radians and local millimetres. Nothing here depends on a render
// clock, so time can stop completely while the document is hidden.
const clamp = (n) => Math.max(-1, Math.min(1, n));
const pulse = (t) => (t > 0 && t < 1 ? Math.sin(Math.PI * t) ** 2 : 0);

function damp(value, target, rate, dt) {
  const next = target + (value - target) * Math.exp(-rate * dt);
  return Math.abs(next - target) < 0.0004 ? target : next;
}

export function createRobotMotion(random = Math.random) {
  const pose = {};
  let time, blinkAt, breatheAt, reactionAt, trackingUntil;
  let x, y, headX, headY, gazeX, gazeY;

  function reset() {
    time = trackingUntil = x = y = headX = headY = gazeX = gazeY = 0;
    reactionAt = -Infinity;
    blinkAt = 3.8 + random() * 2.5;
    breatheAt = 6 + random() * 3;
    return step(0);
  }

  function track(horizontal, vertical) {
    x = clamp(horizontal);
    y = clamp(vertical);
    trackingUntil = time + 1.15;
  }

  function release() {
    trackingUntil = time;
  }

  function react() {
    if (time - reactionAt < 1) return false;
    reactionAt = time;
    if (blinkAt > time) blinkAt = Math.max(blinkAt, time + 1.2);
    return true;
  }

  function follow(tx, ty, seconds) {
    headX = damp(headX, tx, 7.5, seconds);
    headY = damp(headY, ty, 7.5, seconds);
    gazeX = damp(gazeX, tx, 13, seconds);
    gazeY = damp(gazeY, ty, 13, seconds);
  }

  function step(seconds) {
    // Split at inactivity even when a demand-rendered frame spans the timeout.
    const previous = time;
    const trackingTime = Math.max(0, Math.min(seconds, trackingUntil - time));
    if (trackingTime) follow(x, y, trackingTime);
    time += seconds;
    if (time >= trackingUntil) {
      x = y = 0;
      follow(0, 0, seconds - trackingTime);
    }

    // On slow renderers a frame can span the whole 180 ms blink. Show its
    // closed pose once, then reopen without slowing the other controls.
    if (previous < blinkAt + 0.06 && time > blinkAt + 0.12) blinkAt = time - 0.09;
    if (time >= blinkAt + 0.18) blinkAt = time + 3.8 + random() * 2.5;
    if (time >= breatheAt + 2.4) breatheAt = time + 5 + random() * 4;
    const blink = pulse((time - blinkAt) / 0.18);
    const breath = pulse((time - breatheAt) / 2.4);
    const reaction = time - reactionAt;
    const smile = pulse(reaction);
    const nod = pulse((reaction - 0.1) / 0.64);

    pose.yaw = headX * 0.08;
    pose.pitch = -headY * 0.05 + nod * 0.058 - breath * 0.011;
    pose.roll = smile * 0.035 - breath * 0.009;
    pose.lift = breath * 0.65;
    pose.eyeX = gazeX * 3;
    pose.eyeY = gazeY * 2 + smile * 1.4;
    pose.eyeScale = (1 - 0.88 * blink) * (1 + 0.1 * smile);
    pose.reacting = reaction < 1;
    pose.active = pose.reacting || time >= blinkAt || time >= breatheAt ||
      headX !== x || headY !== y || gazeX !== x || gazeY !== y;
    pose.wakeIn = pose.active ? 0 : Math.min(blinkAt, breatheAt,
      trackingUntil > time ? trackingUntil : Infinity) - time;
    return pose;
  }

  reset();
  return { track, release, react, step, reset };
}
