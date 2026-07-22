import type { ImageMetadata } from 'astro';

export interface Photo {
  id: string;
  image: ImageMetadata;
  alt: string;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/photos/*.{jpg,jpeg,png}',
  { eager: true }
);

export const photos: Photo[] = Object.entries(modules)
  .map(([filePath, mod]) => {
    const filename = filePath.split('/').pop()!;
    const id = filename.replace(/\.[^.]+$/, '');
    return { id, image: mod.default, alt: id.replace(/-/g, ' ') };
  })
  .sort((a, b) => a.id.localeCompare(b.id));
