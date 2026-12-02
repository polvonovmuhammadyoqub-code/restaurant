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
  const interactionTimeoutRef = useRef<number | null>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // A slow, continuous marquee: no interval, pauses, or snap between cards.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || paused || reduceMotion || !inView || interacting || menuVideos.length < 2) return;

    let frame = 0;
    let previous = 0;
    const pixelsPerSecond = 22;

    const tick = (now: number) => {
      if (previous && !document.hidden) {
        const elapsed = Math.min((now - previous) / 1000, 0.05);
        const firstCard = track.querySelector<HTMLElement>('.menu-motion-card');
        const halfway = firstCard ? (firstCard.offsetWidth + 12) * menuVideos.length : 0;
        if (halfway > 0) {
          offsetRef.current = (offsetRef.current + pixelsPerSecond * elapsed) % halfway;
          track.scrollLeft = offsetRef.current;
        }
      }
      previous = now;
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [paused, reduceMotion, inView, interacting]);

  useEffect(() => () => {
    if (interactionTimeoutRef.current !== null) window.clearTimeout(interactionTimeoutRef.current);
  }, []);

  const resumeAfterTouch = () => {
    if (interactionTimeoutRef.current !== null) window.clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = window.setTimeout(() => setInteracting(false), 1200);
  };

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
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setInteracting(true); }}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse') setInteracting(false); }}
        onFocus={() => setInteracting(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
        onTouchStart={() => { setInteracting(true); if (interactionTimeoutRef.current !== null) window.clearTimeout(interactionTimeoutRef.current); }}
        onTouchEnd={resumeAfterTouch}
        onTouchCancel={resumeAfterTouch}
        onScroll={() => { if (interacting && trackRef.current) offsetRef.current = trackRef.current.scrollLeft; }}
      >
        {[...menuVideos, ...menuVideos].map(({ slide, label }, index) => (
          <article className="menu-motion-card" key={`${slide.src}-${index}`}
            aria-hidden={index >= menuVideos.length ? true : undefined}>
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
