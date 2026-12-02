declare const __SOFRA_VIDEO_POSTERS__: readonly string[];
declare const __TAVRENO_MENU_VIDEOS__: readonly string[];
declare const __TAVRENO_ABOUT_IMAGES__: readonly string[];

export type VideoSlide = { src: string; poster?: string; objectPosition?: string };

const availablePosters = new Set(__SOFRA_VIDEO_POSTERS__);

const stockVideoSources: Record<string, string> = {
  'hero-1': 'https://www.pexels.com/download/video/8901999/',
  'hero-2': 'https://www.pexels.com/download/video/8627104/',
  'hero-3': 'https://www.pexels.com/download/video/3583034/',
  'food-1': 'https://www.pexels.com/download/video/6222568/',
  'food-2': 'https://www.pexels.com/download/video/28368574/',
  'food-3': 'https://www.pexels.com/download/video/15471883/',
};

const useLocalRestaurantVideos = import.meta.env.VITE_USE_LOCAL_RESTAURANT_VIDEOS === '1';

function video(name: string): VideoSlide {
  const poster = `${name}.webp`;
  return {
    src: useLocalRestaurantVideos ? `/videos/${name}.mp4` : stockVideoSources[name],
    poster: availablePosters.has(poster) ? `/videos/posters/${poster}` : undefined,
  };
}

export const heroVideos = ['hero-1', 'hero-2', 'hero-3', 'food-1'].map(video);
export const foodVideos = ['food-1', 'food-2', 'food-3'].map(video);

const availableMenuVideos = new Set(__TAVRENO_MENU_VIDEOS__);

const menuSources = [
  { file: 'menu-wok-fire.mp4', label: 'Jonli Olov va Wok Mahorati' },
  { file: 'menu-chef-cooking.mp4', label: 'Shef mahorati' },
  { file: 'menu-plating.mp4', label: 'Shef bezagi' },
  { file: 'menu-pasta.mp4', label: 'Fettuccine' },
  { file: 'menu-chicken-rice.mp4', label: 'Qozon Oshining Sehrli Damlanishi' },
  { file: 'menu-pizza.mp4', label: 'Pizza' },
  { file: 'menu-pilaf.mp4', label: 'Palov' },
];

// Keep the second existing palov tile until both new scenes are available.
if (!availableMenuVideos.has('menu-wok-fire.mp4') || !availableMenuVideos.has('menu-chicken-rice.mp4')) {
  menuSources.splice(3, 0, { file: 'menu-plov.mp4', label: 'Osh palov' });
}

export const menuVideos = menuSources
  .filter(({ file }) => availableMenuVideos.has(file))
  .map(({ file, label }) => {
    const frame = file.replace(/\.mp4$/, '.webp');
    return {
      label,
      slide: {
        src: `/videos/menu/${file}`,
        poster: availablePosters.has(frame) ? `/videos/posters/${frame}` : undefined,
      },
    };
  });

const availableAboutImages = new Set(__TAVRENO_ABOUT_IMAGES__);

export function getAboutImage(name: string): string | undefined {
  const asset = [`${name}.webp`, `${name}.jpg`].find((file) => availableAboutImages.has(file));
  return asset && `/images/about/${asset}`;
}
