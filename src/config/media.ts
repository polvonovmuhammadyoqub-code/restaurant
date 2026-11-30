declare const __SOFRA_VIDEO_POSTERS__: readonly string[];

export type VideoSlide = { src: string; poster?: string };

const availablePosters = new Set(__SOFRA_VIDEO_POSTERS__);

function video(name: string): VideoSlide {
  const poster = `${name}.webp`;
  return {
    src: `/videos/${name}.mp4`,
    poster: availablePosters.has(poster) ? `/videos/posters/${poster}` : undefined,
  };
}

export const heroVideos = ['hero-1', 'hero-2', 'hero-3'].map(video);
export const foodVideos = ['food-1', 'food-2', 'food-3'].map(video);
