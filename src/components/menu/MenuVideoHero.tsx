import { menuVideoPoster, menuVideos } from '../../config/media';
import { VideoCarousel } from '../VideoCarousel';

const labels = ['Chef plating', 'Fettuccine', 'Osh palov', 'Pizza', 'Palov'];

export function MenuVideoHero() {
  return (
    <section className="menu-motion-board" aria-labelledby="menu-title">
      <div className="menu-motion-heading">
        <div>
          <p>TAVRENO · VIDEO MENYU</p>
          <h1 id="menu-title">Mashhur taomlar</h1>
        </div>
        <span>Harakatdagi taomlar</span>
      </div>

      <div className="menu-motion-track" aria-label="Taomlar video tasmalari">
        {menuVideos.map((slide, index) => (
          <article className="menu-motion-card" key={slide.src}>
            <VideoCarousel
              slides={[slide]}
              still={menuVideoPoster}
              className="menu-motion-video"
              fallback={null}
            />
            <div className="menu-motion-label">
              <span>{labels[index] ?? 'TAVRENO'}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
