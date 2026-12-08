import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { menuVideos } from '../../config/media';
import { useLanguage } from '../../i18n/LanguageContext';
import { VideoCarousel } from '../VideoCarousel';

function centerTile(track: HTMLDivElement, index: number, behavior: ScrollBehavior) {
  const tile = track.children[index];
  if (!(tile instanceof HTMLElement)) return;
  track.scrollTo({ left: tile.offsetLeft + (tile.offsetWidth - track.clientWidth) / 2, behavior });
}

export function MenuVideoHero() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const active = useRef(0);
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
    const timer = window.setInterval(() => {
      const next = (active.current + 1) % menuVideos.length;
      centerTile(track, next, next === 0 ? 'instant' : 'smooth');
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, reduce, visible, tabVisible, interacting]);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function detectCenter(track: HTMLDivElement) {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = Infinity;
    Array.from(track.children).forEach((child, index) => {
      if (!(child instanceof HTMLElement)) return;
      const distance = Math.abs(child.offsetLeft + child.offsetWidth / 2 - center);
      if (distance < best) {
        best = distance;
        active.current = index;
      }
    });
  }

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
      onFocus={() => setInteracting(true)} onBlur={() => setInteracting(false)}
      onTouchStart={() => { window.clearTimeout(timeout.current); setInteracting(true); }}
      onTouchEnd={endTouch} onTouchCancel={endTouch}
      onScroll={(event) => detectCenter(event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        centerTile(event.currentTarget, Math.max(0, Math.min(menuVideos.length - 1, active.current + direction)), reduce ? 'instant' : 'smooth');
      }}>
      {menuVideos.map(({ slide, label }) => <article className="menu-motion-card" key={slide.src}>
        <VideoCarousel slides={[slide]} still={slide.poster} className="menu-motion-video" fallback={null} pausePlayback={paused} />
        <div className="menu-motion-label"><span>{t(label)}</span></div>
      </article>)}
    </div>
  </section>;
}
