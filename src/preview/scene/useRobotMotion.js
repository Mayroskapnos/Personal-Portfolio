import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ClampToEdgeWrapping, Raycaster, Vector2, Vector3 } from "three";
import { referenceHeight, referenceWidth } from "./calibration";
import { createRobotMotion } from "./robotMotion";

function bindPose(model) {
  const torso = model.getObjectByName("TorsoPivot");
  const head = model.getObjectByName("HeadPivot");
  const eyes = model.getObjectByName("EyesPivot");
  const seatY = torso.position.y;
  const eyeOrigin = eyes.position.clone();
  const offset = new Vector3();

  // Only the visor needs a private texture transform. Leave useGLTF's cache
  // and the independent ear glow untouched, including across Strict Mode mounts.
  const visor = head.children.find((mesh) => mesh.material?.name === "Smoked visor");
  const original = visor.material;
  const material = original.clone();
  const glow = original.emissiveMap.clone();
  glow.wrapS = glow.wrapT = ClampToEdgeWrapping;
  material.emissiveMap = glow;
  visor.material = material;
  const eyeHeight = eyes.scale.y;
  const centerV = 0.5 + 1.75 / 94; // Inverted glTF V in the 120 × 94 mm visor map.

  function apply(pose) {
    torso.position.y = seatY + pose.lift * 0.001;
    head.rotation.set(pose.pitch, pose.yaw, pose.roll);
    offset.set(pose.eyeX * eyes.scale.x, pose.eyeY * eyeHeight, 0).multiplyScalar(0.001);
    eyes.position.copy(eyeOrigin).add(offset.applyQuaternion(eyes.quaternion));
    eyes.scale.y = eyeHeight * pose.eyeScale;
    glow.repeat.y = 1 / pose.eyeScale;
    glow.offset.set(-pose.eyeX / 120, centerV * (1 - glow.repeat.y) + (pose.eyeY / 94) * glow.repeat.y);
  }

  return {
    apply,
    dispose() {
      visor.material = original;
      glow.dispose();
      material.dispose();
    },
  };
}

export function useRobotMotion(scene) {
  const model = useMemo(() => scene.clone(true), [scene]);
  const { gl, camera, invalidate } = useThree();
  const advance = useRef(null);
  useFrame(() => advance.current?.());

  useLayoutEffect(() => {
    const rig = bindPose(model);
    const motion = createRobotMotion();
    const robot = model.getObjectByName("Robot");
    const canvas = gl.domElement;
    const stage = canvas.parentElement.parentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ray = new Raycaster();
    const ndc = new Vector2();
    let timer, press, lastTime, pending;
    const paused = () => document.hidden || reduced.matches;

    function request() {
      if (pending || paused()) return;
      clearTimeout(timer);
      pending = true;
      invalidate();
    }

    function tick() {
      const now = performance.now();
      const pose = motion.step((now - lastTime) / 1000);
      lastTime = now;
      return pose;
    }

    advance.current = () => {
      if (!pending || paused()) return;
      pending = false;
      const pose = tick();
      rig.apply(pose);
      if (pose.active) request();
      else timer = setTimeout(request, Math.ceil(pose.wakeIn * 1000));
    };

    function visibility() {
      clearTimeout(timer);
      pending = false;
      press = null;
      lastTime = performance.now();
      if (reduced.matches) {
        rig.apply(motion.reset());
        if (!document.hidden) invalidate();
      } else request();
    }

    // Neither the transparent canvas nor a DOM hit area should intercept the
    // monitor. Map actual browser coordinates through the same contain framing.
    function pointer(event) {
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(box.width / referenceWidth, box.height / referenceHeight);
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      ndc.set((2 * dx) / box.width, (-2 * dy) / box.height);
      return { x: dx / scale + referenceWidth / 2, y: dy / scale + referenceHeight / 2 };
    }

    function move(event) {
      if (paused() || event.pointerType !== "mouse" || !stage.contains(event.target)) return;
      const { x, y } = pointer(event);
      if (!pending) tick();
      motion.track((x - 1047) / 665, (354 - y) / 420);
      request();
    }

    function leave(event) {
      if (paused() || event.relatedTarget) return;
      if (!pending) tick();
      motion.release();
      request();
    }

    function canTap(event) {
      return !paused() && event.isPrimary && event.button === 0 && stage.contains(event.target) &&
        !event.target.closest("button, a, input, select, textarea, [role='button'], [contenteditable]");
    }

    function down(event) {
      press = null;
      if (!canTap(event)) return;
      const { x, y } = pointer(event);
      if (x >= 965 && x <= 1185 && y >= 252 && y <= 590) {
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    }

    function up(event) {
      const start = press;
      press = null;
      if (!start || start.id !== event.pointerId || !canTap(event) ||
          Math.hypot(start.x - event.clientX, start.y - event.clientY) > 7) return;
      pointer(event);
      ray.setFromCamera(ndc, camera);
      // Include the laptop as an occluder, but only respond to visible robot parts.
      const hit = ray.intersectObject(model, true)[0];
      if (!hit || !robot.getObjectById(hit.object.id)) return;
      if (!pending) tick();
      if (motion.react()) request();
    }

    const listeners = { pointermove: move, pointerout: leave, pointerdown: down, pointerup: up,
      pointercancel: () => { press = null; } };
    for (const [type, handler] of Object.entries(listeners)) {
      window.addEventListener(type, handler, { passive: true });
    }
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", visibility);
    visibility();
    return () => {
      advance.current = null;
      clearTimeout(timer);
      for (const [type, handler] of Object.entries(listeners)) window.removeEventListener(type, handler);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", visibility);
      rig.dispose();
    };
  }, [model, gl, camera, invalidate]);
  return model;
}
