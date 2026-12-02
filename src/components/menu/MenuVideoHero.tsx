import { menuVideoPoster, menuVideos } from '../../config/media';
import { restaurant } from '../../config/restaurant';
import { VideoCarousel } from '../VideoCarousel';

export function MenuVideoHero({ previewName }: { previewName?: string }) {
  return (
    <div className="menu-video-hero">
      <VideoCarousel
        slides={menuVideos}
        still={menuVideoPoster}
        className="menu-video-media"
        fallback={null}
        showIndicators
      />
      <div className="menu-video-copy">
        <p className="menu-wordmark">{restaurant.restaurantName} {restaurant.subtitle}</p>
        <h1 id="menu-title">Menyu</h1>
        <p className="menu-video-description">Taomlarni ko‘ring, sevimlilaringizni tanlang.</p>
        {previewName && <p className="menu-test-note">Test menyu · {previewName}</p>}
      </div>
    </div>
  );
}
