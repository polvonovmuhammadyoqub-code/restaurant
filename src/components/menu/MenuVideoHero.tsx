import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { menuVideos } from '../../config/media';
import { useLanguage } from '../../i18n/LanguageContext';
import { VideoCarousel } from '../VideoCarousel';

export function MenuVideoHero() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const timeout = useRef<number>(undefined);
  const PauseIcon = paused ? Play : Pause;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(track);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || paused || reduce || !visible || !tabVisible || interacting || menuVideos.length < 2) return;
    let frame = 0;
    let previous = 0;
    const pixelsPerSecond = 24;
    const tick = (now: number) => {
      if (previous) {
        const elapsed = Math.min((now - previous) / 1000, 0.05);
        const first = track.children[0] as HTMLElement | undefined;
        const repeated = track.children[menuVideos.length] as HTMLElement | undefined;
        const cycle = first && repeated ? repeated.offsetLeft - first.offsetLeft : 0;
        if (cycle > 0) {
          offset.current = (offset.current + pixelsPerSecond * elapsed) % cycle;
          track.scrollLeft = offset.current;
        }
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, reduce, visible, tabVisible, interacting]);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function endTouch() {
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setInteracting(false), 1600);
  }

  return <section className="menu-motion-board" aria-labelledby="menu-title">
    <div className="menu-motion-heading">
      <div><p>{t('TAVRENO · VIDEO MENYU')}</p><h1 id="menu-title">{t('Mashhur taomlar')}</h1></div>
      {menuVideos.length > 0 && <div className="menu-motion-tools">
        <span>{t('Taom tayyorlash jarayonidan lavhalar')}</span>
        {!reduce && <button type="button" className="menu-motion-pause"
          aria-label={t(paused ? 'Videolarni davom ettirish' : 'Videolarni to‘xtatish')}
          onClick={() => setPaused((value) => !value)}>
          <PauseIcon size={17} aria-hidden="true" />
        </button>}
      </div>}
    </div>
    <div className="menu-motion-track" role="region" aria-label={t('Avtomatik aylanuvchi taomlar video tasmasi')}
      tabIndex={0} ref={trackRef}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setInteracting(true); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setInteracting(false); }}
      onTouchStart={() => { window.clearTimeout(timeout.current); setInteracting(true); }}
      onTouchEnd={endTouch} onTouchCancel={endTouch}
      >
      {[...menuVideos, ...menuVideos, ...menuVideos].map(({ slide, label }, index) => <article className="menu-motion-card" key={`${slide.src}-${index}`} aria-hidden={index >= menuVideos.length ? true : undefined}>
        <VideoCarousel slides={[slide]} still={slide.poster} className="menu-motion-video" fallback={null} pausePlayback={paused} />
        <div className="menu-motion-label"><span>{t(label)}</span></div>
      </article>)}
    </div>
  </section>;
}
