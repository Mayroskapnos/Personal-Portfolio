import { createContext, useContext, useEffect, useMemo } from "react";
import {
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  RGBAFormat,
} from "three";

const ReflectionContext = createContext(null);

// A small linear HDR probe for the studio props only. Each strip describes the
// direction, angular spread and radiance of an existing studio highlight.
// Three prefilters the shared texture once for all material roughness levels.
const strips = [
  // azimuth, elevation, horizontal and vertical spread (radians), linear RGB
  [-2.61, 0.02, 0.15, 0.82, 10, 2.1, 0.16],
  [-0.57, 0.12, 0.16, 0.73, 3.2, 0.57, 8.4],
  [-1.52, 0.64, 0.71, 0.19, 1.65, 2.2, 4.7],
  [1.32, 0.59, 0.43, 0.29, 0.48, 0.47, 0.72],
];

function studioProbe() {
  const width = 256,
    height = 128;
  const pixels = new Uint16Array(width * height * 4);
  let index = 0;
  for (let y = 0; y < height; y++) {
    const latitude = ((y + 0.5) / height - 0.5) * Math.PI;
    for (let x = 0; x < width; x++) {
      const longitude = ((x + 0.5) / width - 0.5) * Math.PI * 2;
      let r = 0.012,
        g = 0.009,
        b = 0.022;
      for (const [azimuth, elevation, spreadX, spreadY, red, green, blue] of strips) {
        const dx = (longitude - azimuth) / spreadX;
        const dy = (latitude - elevation) / spreadY;
        const weight = Math.exp(-dx * dx - dy * dy);
        r += red * weight;
        g += green * weight;
        b += blue * weight;
      }
      pixels[index++] = DataUtils.toHalfFloat(r);
      pixels[index++] = DataUtils.toHalfFloat(g);
      pixels[index++] = DataUtils.toHalfFloat(b);
      pixels[index++] = DataUtils.toHalfFloat(1);
    }
  }
  const texture = new DataTexture(pixels, width, height, RGBAFormat, HalfFloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function StudioFinish({ children }) {
  const probe = useMemo(studioProbe, []);
  useEffect(() => () => probe.dispose(), [probe]);
  return <ReflectionContext.Provider value={probe}>{children}</ReflectionContext.Provider>;
}

export function useStudioFinish() {
  return useContext(ReflectionContext);
}
