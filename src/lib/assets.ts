import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

export function asset(path: string): ImageMetadata {
  const mod = images[`/src/assets/${path}`];
  if (!mod) {
    throw new Error(`Imagen no encontrada: ${path}`);
  }
  return mod.default;
}

export function optionalAsset(path?: string): ImageMetadata | undefined {
  return path ? asset(path) : undefined;
}
