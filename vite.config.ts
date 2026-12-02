import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

function listMedia(path: string, extension: RegExp) {
  const directory = new URL(path, import.meta.url);
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((file) => file.isFile() && extension.test(file.name))
    .map(({ name }) => name);
}

export default defineConfig({
  define: {
    __SOFRA_VIDEO_POSTERS__: JSON.stringify(listMedia('./public/videos/posters/', /\.webp$/)),
    __TAVRENO_MENU_VIDEOS__: JSON.stringify(listMedia('./public/videos/menu/', /\.mp4$/)),
    __TAVRENO_ABOUT_IMAGES__: JSON.stringify(listMedia('./public/images/about/', /\.(webp|jpg)$/)),
  },
});
