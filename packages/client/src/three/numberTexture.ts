import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

/**
 * Draws a number token onto a canvas using the browser's built-in font
 * rendering (no network font fetch — avoids relying on drei's <Text>,
 * which loads its default font from a CDN and has no offline fallback).
 */
export function getNumberTexture(value: number, isHot: boolean): THREE.CanvasTexture {
  const key = `${value}:${isHot}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = isHot ? "#b4402a" : "#2b2621";
  ctx.font = "700 72px 'Poppins', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(value), size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}
