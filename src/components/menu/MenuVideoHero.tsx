import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { menuVideos } from '../../config/media';
import { VideoCarousel } from '../VideoCarousel';

export function MenuVideoHero() {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const PauseIcon = paused ? Play : Pause;

  return (
    <section className="menu-motion-board" aria-labelledby="menu-title">
      <div className="menu-motion-heading">
        <div>
          <p>TAVRENO · VIDEO MENYU</p>
          <h1 id="menu-title">Mashhur taomlar</h1>
        </div>
        {menuVideos.length > 0 && (
          <div className="menu-motion-tools">
            <span>Taom tayyorlash jarayonidan lavhalar</span>
            {!reduceMotion && (
              <button
                type="button"
                className="menu-motion-pause"
                aria-label={paused ? 'Videolarni davom ettirish' : 'Videolarni to‘xtatish'}
                onClick={() => setPaused((value) => !value)}
              >
                <PauseIcon size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="menu-motion-track" role="region" aria-label="Taomlar video tasmalari" tabIndex={0}>
        {menuVideos.map(({ slide, label }) => (
          <article className="menu-motion-card" key={slide.src}>
            <VideoCarousel
              slides={[slide]}
              still={slide.poster}
              className="menu-motion-video"
              fallback={null}
              pausePlayback={paused}
            />
            <div className="menu-motion-label">
              <span>{label}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
