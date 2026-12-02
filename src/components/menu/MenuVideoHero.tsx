import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { menuVideos } from '../../config/media';
import { VideoCarousel } from '../VideoCarousel';

export function MenuVideoHero() {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [interacting, setInteracting] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || paused || reduceMotion || !inView || interacting || menuVideos.length < 2) return;

    const timer = window.setInterval(() => {
      if (document.hidden || track.scrollWidth <= track.clientWidth + 2) return;
      const card = track.querySelector<HTMLElement>('.menu-motion-card');
      if (!card) return;
      const step = card.getBoundingClientRect().width + 12;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      track.scrollTo({ left: atEnd ? 0 : Math.min(track.scrollLeft + step, track.scrollWidth), behavior: 'smooth' });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, inView, interacting]);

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

      <div
        className="menu-motion-track"
        role="region"
        aria-label="Avtomatik aylanuvchi taomlar video tasmasi"
        tabIndex={0}
        ref={trackRef}
        onPointerEnter={() => setInteracting(true)}
        onPointerLeave={() => setInteracting(false)}
        onFocus={() => setInteracting(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
        onTouchStart={() => setInteracting(true)}
        onTouchEnd={() => setInteracting(false)}
      >
        {menuVideos.map(({ slide, label }) => (
          <article className="menu-motion-card" key={slide.src}>
            <VideoCarousel
              slides={[slide]}
              still={slide.poster}
              className="menu-motion-video"
              fallback={null}
              pausePlayback={paused}
            />
            <div className="menu-motion-label"><span>{label}</span></div>
          </article>
        ))}
      </div>
    </section>
  );
}
