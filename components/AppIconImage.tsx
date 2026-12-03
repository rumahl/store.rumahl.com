"use client";

import {useCallback, useState} from "react";

const hues = new Map<string, number | null>();

function clearColor(scope: HTMLElement | null) {
  scope?.style.removeProperty("--app-hue");
  scope?.style.removeProperty("--app-saturation");
}

/** Opaque share of a 32×32 thumbnail. Icons with a real background are close
 * to 1; transparent logos are lower and need the store's inset frame. */
function iconCoverage(image: HTMLImageElement): number {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d", {willReadFrequently: true});
    if (!context) return 1;
    context.drawImage(image, 0, 0, 32, 32);
    const {data} = context.getImageData(0, 0, 32, 32);
    let opaque = 0;
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] > 220) opaque += 1;
    }
    return opaque / (32 * 32);
  } catch {
    // A tainted canvas cannot be inspected; keep the normal cover fit.
    return 1;
  }
}

function iconHue(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext("2d");
  if (!context) return null;

  try {
    context.drawImage(image, 0, 0, 32, 32);
    const {data} = context.getImageData(0, 0, 32, 32);
    const bins = Array.from({length: 24}, () => ({weight: 0, hue: 0}));
    for (let index = 0; index < data.length; index += 4) {
      const red = data[index] / 255;
      const green = data[index + 1] / 255;
      const blue = data[index + 2] / 255;
      const max = Math.max(red, green, blue);
      const min = Math.min(red, green, blue);
      const chroma = max - min;
      const alpha = data[index + 3] / 255;
      if (chroma < .11 || max < .18 || alpha < .55) continue;
      let segment = (red - green) / chroma + 4;
      if (max === red) segment = (green - blue) / chroma;
      else if (max === green) segment = (blue - red) / chroma + 2;
      const hue = (segment * 60 + 360) % 360;
      const bin = bins[Math.floor(hue / 15)];
      const weight = chroma * chroma * alpha;
      bin.weight += weight;
      bin.hue += weight * hue;
    }
    let best = 0;
    const score = (index: number) => bins[index].weight + .5 * (bins[(index + 23) % 24].weight + bins[(index + 1) % 24].weight);
    for (let index = 1; index < bins.length; index++) {
      if (score(index) > score(best)) best = index;
    }
    if (score(best) < 2) return null;
    const {weight, hue} = bins[best];
    return weight ? Math.round(hue / weight) : best * 15 + 7;
  } catch {
    return null;
  }
}

export function AppIconImage({src, onHue}: {src: string; onHue?: (hue: number | null) => void}) {
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const measure = useCallback((image: HTMLImageElement) => {
    const ratio = image.naturalWidth / image.naturalHeight;
    const square = Number.isFinite(ratio) && Math.abs(ratio - 1) <= 0.03;
    // Non-square artwork and transparent logos get the inset frame; only
    // artwork that already brings its own background fills the tile.
    setFit(square && iconCoverage(image) >= 0.82 ? "cover" : "contain");
  }, []);
  const applyColor = useCallback((image: HTMLImageElement) => {
    const scope = image.closest<HTMLElement>("[data-app-accent]");
    if ((!scope && !onHue) || !image.complete || !image.naturalWidth) return;
    const key = image.currentSrc || image.src;
    const hue = hues.has(key) ? hues.get(key) : iconHue(image);
    hues.set(key, hue ?? null);
    onHue?.(hue ?? null);
    if (hue === undefined || hue === null) {
      clearColor(scope);
      return;
    }
    scope?.style.setProperty("--app-hue", String(hue));
    scope?.style.setProperty("--app-saturation", "66%");
  }, [onHue]);

  const attach = useCallback((image: HTMLImageElement | null) => {
    if (!image) return;
    applyColor(image);
    // A cached image can be complete before React attaches onLoad.
    if (image.complete) measure(image);
    const scope = image.closest<HTMLElement>("[data-app-accent]");
    return () => clearColor(scope);
  }, [applyColor, measure, src]);

  return <img
    ref={attach}
    onLoad={(event) => { applyColor(event.currentTarget); measure(event.currentTarget); }}
    onError={(event) => {
      clearColor(event.currentTarget.closest("[data-app-accent]"));
      onHue?.(null);
    }}
    src={src}
    alt=""
    data-fit={fit}
    width={80}
    height={80}
    loading="lazy"
  />;
}
