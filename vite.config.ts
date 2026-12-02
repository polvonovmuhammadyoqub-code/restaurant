import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

const posterDirectory = new URL('./public/videos/posters/', import.meta.url);
const posters = existsSync(posterDirectory)
  ? readdirSync(posterDirectory, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith('.webp'))
    .map(({ name }) => name)
  : [];
const menuVideoDirectory = new URL('./public/videos/menu/', import.meta.url);
const menuVideos = existsSync(menuVideoDirectory)
  ? readdirSync(menuVideoDirectory, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith('.mp4'))
    .map(({ name }) => name)
  : [];

export default defineConfig({
  define: {
    __SOFRA_VIDEO_POSTERS__: JSON.stringify(posters),
    __TAVRENO_MENU_VIDEOS__: JSON.stringify(menuVideos),
  },
});
