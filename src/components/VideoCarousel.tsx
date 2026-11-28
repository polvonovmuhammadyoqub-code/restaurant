import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { VideoSlide } from '../config/media';

export function VideoCarousel({ slides, hero = false }: { slides: VideoSlide[]; hero?: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(hero);
  const [current, setCurrent] = useState(0);
  const [ready, setReady] = useState<string>();
  const [failed, setFailed] = useState<string[]>([]);
  const reduceMotion = useReducedMotion();
  const available = slides.filter(({ src }) => !failed.includes(src));
  const slide = available[current % available.length];

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) setReady(undefined);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduceMotion || available.length < 2 || ready !== slide?.src) return;
    const timeout = window.setTimeout(() => setCurrent((index) => index + 1), 5000);
    return () => window.clearTimeout(timeout);
  }, [visible, reduceMotion, available.length, ready, slide]);

  const displayed = available.find(({ src }) => src === ready);
  const layers = displayed && displayed.src !== slide?.src ? [displayed, slide] : [slide];

  return (
    <div className={hero ? 'video-carousel hero-video' : 'video-carousel food-video'} ref={container}>
      {!hero && (!displayed || !visible || reduceMotion) &&
        <span className="video-placeholder">Video tez orada qo‘shiladi</span>}
      <AnimatePresence>
        {visible && !reduceMotion && layers.map((layer) => layer && (
          <motion.video
            key={layer.src}
            src={layer.src}
            poster={layer.poster}
            aria-hidden="true"
            preload="metadata"
            muted
            playsInline
            autoPlay
            loop
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: ready === layer.src ? 1 : 0, scale: 1.035 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.8 }, scale: { duration: 5, ease: 'linear' } }}
            onPlaying={() => {
              if (layer.src === slide?.src) setReady(layer.src);
            }}
            onError={() => setFailed((sources) => [...sources, layer.src])}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
