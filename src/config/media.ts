declare const __SOFRA_VIDEO_POSTERS__: readonly string[];
declare const __TAVRENO_MENU_VIDEOS__: readonly string[];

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

const menuSources: Array<{ local: string; fallback?: string }> = [
  { local: 'menu-plating.mp4' },
  { local: 'menu-pasta.mp4' },
  {
    local: 'menu-plov.mp4',
    fallback: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Cooking_Plov.webm',
  },
  { local: 'menu-pizza.mp4' },
  {
    local: 'menu-pilaf.mp4',
    fallback: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Cooking_Pilaf.webm',
  },
];

export const menuVideoPoster = '/images/menu/01_truffle_fettuccine.jpg';
export const menuVideos: VideoSlide[] = menuSources
  .map(({ local, fallback }) => {
    if (availableMenuVideos.has(local)) return { src: `/videos/menu/${local}` };
    if (fallback) return { src: fallback };
    return null;
  })
  .filter((slide): slide is VideoSlide => Boolean(slide));
