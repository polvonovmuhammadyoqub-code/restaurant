declare const __SOFRA_VIDEO_POSTERS__: readonly string[];

export type VideoSlide = { src: string; poster?: string };

const availablePosters = new Set(__SOFRA_VIDEO_POSTERS__);

const stockVideoSources: Record<string, string> = {
  'hero-1': 'https://www.pexels.com/download/video/36805137/',
  'hero-2': 'https://www.pexels.com/download/video/35545287/',
  'hero-3': 'https://www.pexels.com/download/video/19905887/',
  'food-1': 'https://www.pexels.com/download/video/35517076/',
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

export const heroVideos = ['hero-1', 'hero-2', 'hero-3'].map(video);
export const foodVideos = ['food-1', 'food-2', 'food-3'].map(video);
