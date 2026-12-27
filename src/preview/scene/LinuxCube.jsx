import { At, Decal, Spill } from "./StudioParts";
import { useStudioFinish } from "./StudioFinish";

// Local coordinates on the front plate. The outline, toes, folded wings
// and bill are engraved on the small illuminated badge.
function tux(ctx) {
  const silhouette = new Path2D(
    [
      "M18 45 C14 39 22 32 25 25 C28 20 24 11 30 7 C34 3 42 5 44 12",
      "C46 16 43 21 47 26 C50 31 58 37 54 46",
      "M26 35 C21 43 25 46 28 49 M45 31 Q54 45 45 48",
      "M30 59 Q36 61 43 59 M17 44 Q20 41 24 47 L30 55 Q34 64 25 63",
      "L14 60 Q10 59 13 54 Q11 51 15 50Z",
      "M46 46 Q51 42 54 47 L56 51 Q62 53 60 57 L51 62 Q42 66 43 56Z",
      "M29 22 Q35 17 42 22 Q36 29 29 22Z",
    ].join(" "),
  );
  ctx.strokeStyle = "#fff4b8";
  ctx.lineWidth = 1.6;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.shadowColor = "#ff6702";
  for (const blur of [12, 5, 2]) {
    ctx.shadowBlur = blur;
    ctx.stroke(silhouette);
  }
  ctx.lineWidth = 1.15;
  for (const x of [32, 39]) {
    ctx.beginPath();
    ctx.ellipse(x, 17, 1.8, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// The lamp is visible through the thin side wall at the lower corner.
// Restrict that emission to the cube so it cannot change the scene lighting.
function lampFinish(shader) {
  shader.vertexShader =
    "varying vec3 local;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nlocal = position / 60.;",
    );
  shader.fragmentShader =
    "varying vec3 local;\n" +
    shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
    float side = smoothstep(.91,1.,local.x);
    float base = exp(-2.95 * (local.y + 1.));
    float glow = exp(-2.6 * length(local.xy - vec2(.93, -.95)));
    totalEmissiveRadiance += vec3(1.,.235,.018) * (base * side * 3.65 + glow * .32);
    totalEmissiveRadiance += vec3(.085,.012,.26) * side * smoothstep(-.4,1.,local.y);
    totalEmissiveRadiance += vec3(.65,.12,.02) * smoothstep(.90,1.,local.y) * max(0., .45-local.x);`,
    );
}

export function LinuxCube() {
  const envMap = useStudioFinish();
  return (
    <At name="Linux cube" x={1568} y={696} depth={-30} rotation-y={-0.63}>
      <mesh>
        <studioBevel args={[118, 120, 119, 3, 5]} />
        <meshStandardMaterial
          color="#38243e"
          metalness={0.36}
          roughness={0.39}
          envMap={envMap}
          envMapIntensity={0.31}
          onBeforeCompile={lampFinish}
        />
      </mesh>
      <Spill width={110} height={118} color="#ff5905" strength={0.32} position={[0, 0, 60]} />
      <Decal width={70} height={72} position={[0, 1, 60.5]} draw={tux} />
    </At>
  );
}
