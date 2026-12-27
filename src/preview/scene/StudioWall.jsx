import { useEffect, useMemo } from "react";
import { CanvasTexture } from "three";
import { At, Block, Decal, Shelf, Spill } from "./StudioParts";

// Low-frequency occlusion at panel joins, shared by the wall and inset frame.
// The texture is a linear multiplier, independent of the finish's base color.
function panelShade() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 128;
  const ctx = tile.getContext("2d");
  const shade = ctx.createLinearGradient(0, 0, tile.width, 0);
  shade.addColorStop(0, "#595959");
  shade.addColorStop(0.055, "#bdbdbd");
  shade.addColorStop(0.27, "#ffffff");
  shade.addColorStop(0.88, "#dbdbdb");
  shade.addColorStop(1, "#777777");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, tile.width, tile.height);
  return new CanvasTexture(tile);
}

// The halftone is printed on the recessed face of the frame. Coordinates
// are in the artwork's own space, with separate contours for the islands.
function worldPrint(ctx, width, height) {
  const land = new Path2D(
    [
      // North America, Arctic islands and Greenland
      "M8 37 17 30 32 29 44 24 61 24 66 29 58 33 65 38 75 29 80 37 86 39 82 44 91 45 83 51 77 51 75 58 67 61 65 65 68 71 61 66 53 69 55 74 61 74 58 78 66 83 65 87 57 81 49 79 42 70 36 66 32 56 34 48 30 42 25 40 14 46 7 44 15 39Z",
      "M44 21 51 16 60 17 58 21Z M61 14 71 8 82 9 75 17 65 21Z M69 22 78 18 86 27 82 31Z",
      "M83 11 103 4 120 7 115 18 104 22 97 33 91 25 93 17Z",
      // South America
      "M64 85 71 78 82 80 88 85 94 87 97 93 109 96 107 104 100 109 98 118 92 121 88 131 82 139 83 151 77 146 76 135 78 122 77 114 70 109 65 104 62 95 59 92Z",
      // Europe, Asia and the western Pacific
      "M134 56 139 49 147 47 153 38 158 39 161 32 154 36 148 34 158 23 169 20 173 24 169 29 180 33 186 25 197 24 201 18 215 16 223 11 236 15 235 19 245 22 254 18 262 21 273 18 290 23 311 23 314 27 305 31 293 29 280 35 283 43 276 48 270 42 262 45 257 51 261 54 256 58 251 52 247 56 252 63 244 71 237 72 234 76 239 82 237 88 229 84 225 79 225 88 230 96 226 95 219 80 213 73 206 76 201 86 197 88 190 73 183 70 175 66 183 75 174 81 168 75 163 66 171 62 169 58 158 56 161 63 155 59 149 53 150 61 143 54 140 58 134 59Z",
      "M125 30 133 29 130 33Z M138 42 143 47 139 48Z M264 58 270 52 275 45 271 55Z",
      "M223 92 232 101 235 106 224 99Z M235 92 244 87 243 97 239 100Z M252 95 260 94 267 101 258 100Z",
      // Africa, Madagascar and Oceania
      "M135 62 148 61 154 66 163 66 169 78 176 85 185 82 181 91 175 95 175 104 169 109 165 119 157 125 153 120 148 106 150 99 144 91 134 92 126 86 125 76Z",
      "M181 106 185 102 183 113 179 116Z M249 118 260 112 265 106 271 110 276 104 279 114 287 123 280 132 271 134 264 126 249 130Z M293 137 300 130 295 139 290 142Z",
    ].join(" "),
  );
  ctx.clip(land);
  const ink = ctx.createLinearGradient(0, 0, width, height);
  ink.addColorStop(0, "#3b3167");
  ink.addColorStop(0.55, "#302552");
  ink.addColorStop(1, "#443a6d");
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let y = 1; y < height; y += 2.15) {
    for (let x = 1; x < width; x += 2.15) {
      ctx.moveTo(x + 0.86, y);
      ctx.arc(x, y, 0.86, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

function MapPanel({ shade }) {
  return (
    <At name="World map" x={1611} y={113} depth={-775} rotation={[0.5, 0, 0.19]}>
      <Block size={[336, 226, 25]} color="#211931" radius={5} metalness={0.52} roughness={0.32} />
      <Block
        size={[321, 210, 8]}
        color="#42314e"
        position-z={12}
        radius={3}
        metalness={0.6}
        roughness={0.39}
      />
      <Block
        size={[316, 205, 5]}
        color="#231d3b"
        position-z={15}
        radius={2}
        map={shade}
        roughness={0.55}
        metalness={0.04}
      />
      <Decal width={312} height={159} position-z={18} draw={worldPrint} />
      <Block size={[332, 3, 7]} color="#b138fe" lit position={[0, 112, 9]} />
      <Block size={[332, 4, 8]} color="#ff8c35" lit position={[0, -112, 10]} />
      <Spill width={450} height={30} position={[0, 111, 15]} color="#a931f7" strength={0.67} />
      <Spill width={508} height={58} position={[0, -113, 16]} color="#ff7219" strength={0.79} />
    </At>
  );
}

export function StudioWall() {
  const shade = useMemo(panelShade, []);
  useEffect(() => () => shade.dispose(), [shade]);
  return (
    <group name="Wall and shelves">
      <At x={836} y={470} depth={-1300}>
        <Block
          size={[4700, 2800, 32]}
          color="#0d0a16"
          radius={0}
          metalness={0}
          roughness={0.88}
          envMapIntensity={0.08}
        />
        {[-750, -490, -225, 0, 175, 450, 735].map((x) => (
          <Block
            key={x}
            size={[x === 175 ? 157 : 214, 1600, 38]}
            color={x === 175 ? "#39547e" : "#201a30"}
            map={shade}
            metalness={0.07}
            roughness={0.72}
            envMapIntensity={0.17}
            position={[x, 0, 25]}
          />
        ))}
        <Block size={[6, 1100, 8]} color="#ff8d21" lit position={[-23, 0, 56]} />
        <Spill width={64} height={820} color="#f3731a" position={[-23, 365, 61]} strength={0.75} />
        <Spill
          width={320}
          height={600}
          color="#4061a4"
          position={[166, 441, 52]}
          strength={0.64}
          softness={0.66}
        />
        <Spill width={410} height={1200} color="#6619c1" position={[535, 160, 58]} strength={0.42} />
        <Spill width={740} height={385} color="#ff6004" position={[-755, 98, 57]} strength={0.49} />
        <Spill
          width={475}
          height={560}
          color="#902af0"
          position={[730, 132, 55]}
          strength={0.65}
          softness={0.25}
        />
      </At>
      <At x={102} y={218} depth={-880} rotation-z={-0.042}>
        <Block size={[512, 30, 180]} color="#392636" position-z={-90} roughness={0.53} metalness={0.16} />
        <Block
          size={[510, 6, 6]}
          color="#5b3e50"
          position={[0, 12, 0]}
          radius={1}
          metalness={0.46}
          roughness={0.31}
        />
        <Block size={[550, 4, 5]} color="#ff7813" lit position={[0, -157, -123]} />
        <Spill width={780} height={144} color="#ff6b09" position={[0, -156, -115]} strength={0.56} />
        <Spill width={176} height={380} color="#753bbe" position={[-64, 100, -118]} strength={0.72} />
      </At>
      <MapPanel shade={shade} />
      <At x={1625} y={595} depth={-480} rotation-z={-0.026}>
        <Shelf width={493} hue="#ff9662" position-z={-110} />
        <Spill width={395} height={220} position={[-84, 17, -122]} color="#ac32ff" strength={0.8} />
      </At>
    </group>
  );
}
