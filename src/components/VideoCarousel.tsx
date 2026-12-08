import { useLanguage } from '../i18n/LanguageContext';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause } from 'lucide-react';
import type { VideoSlide } from '../config/media';
import './video-carousel.css';

const slideDuration = 5000;
const preloadAfter = 3000;
const fadeDuration = 720;
const startTimeout = 12000;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

type ClipStatus = { playing?: boolean; drawn?: boolean };
type Transition = { from: string; stage: 'preload' | 'advance' };
type VideoLayerProps = {
  src: string;
  objectPosition?: string;
  playing: boolean;
  preload: boolean;
  drawn: boolean;
  shown: boolean;
  incoming: boolean;
  onStatus: (src: string, status: ClipStatus) => void;
  onFailure: (src: string, blocked?: boolean) => void;
};

function VideoLayer({ src, objectPosition, playing, preload, drawn, shown, incoming, onStatus, onFailure }: VideoLayerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<number | null>(null);
  const frameTimeout = useRef<number | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || !playing) return;
    let cancelled = false;

    void video.play().catch((error: unknown) => {
      if (cancelled) return;
      const name = error instanceof DOMException ? error.name : '';
      if (name !== 'AbortError') onFailure(src, name === 'NotAllowedError');
    });

    return () => {
      cancelled = true;
      if (frame.current !== null) {
        video.cancelVideoFrameCallback(frame.current);
        frame.current = null;
      }
      if (frameTimeout.current !== null) {
        window.clearTimeout(frameTimeout.current);
        frameTimeout.current = null;
      }
      video.pause();
    };
  }, [src, playing, onFailure]);

  useEffect(() => {
    if (!playing || drawn) return;
    const timeout = window.setTimeout(() => onFailure(src), startTimeout);
    return () => window.clearTimeout(timeout);
  }, [src, playing, drawn, onFailure]);

  function handlePlaying() {
    onStatus(src, { playing: true });
    const video = ref.current;
    if (!video || drawn || frame.current !== null) return;
    if (!video.requestVideoFrameCallback) {
      onStatus(src, { drawn: true });
      return;
    }
    const showFrame = () => {
      if (frame.current !== null) video.cancelVideoFrameCallback(frame.current);
      frame.current = null;
      if (frameTimeout.current !== null) window.clearTimeout(frameTimeout.current);
      frameTimeout.current = null;
      onStatus(src, { drawn: true });
    };
    frame.current = video.requestVideoFrameCallback(showFrame);
    // A fully transparent layer may not be composited until a frame is decoded.
    frameTimeout.current = window.setTimeout(() => {
      if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) showFrame();
    }, 250);
  }

  return (
    <video
      ref={ref}
      className="video-carousel-clip"
      data-shown={shown}
      data-incoming={incoming}
      data-playing={playing}
      src={src}
      style={{ objectPosition }}
      preload={preload ? 'auto' : 'none'}
      muted
      playsInline
      loop
      aria-hidden="true"
      onPlaying={handlePlaying}
      onPause={() => onStatus(src, { playing: false })}
      onWaiting={() => onStatus(src, { playing: false })}
      onError={() => onFailure(src)}
    />
  );
}

export function VideoCarousel({
  slides,
  hero = false,
  fallback,
  still,
  className = hero ? 'hero-video' : 'food-video',
  showIndicators = false,
  pausePlayback = false,
}: {
  slides: readonly VideoSlide[];
  hero?: boolean;
  fallback?: ReactNode;
  still?: string;
  className?: string;
  showIndicators?: boolean;
  pausePlayback?: boolean;
}) {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() => {
    const visible = hero || typeof IntersectionObserver === 'undefined';
    return { visible, seen: visible };
  });
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [blocked, setBlocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, ClipStatus>>({});
  const [transition, setTransition] = useState<Transition | null>(null);
  const [loadedPoster, setLoadedPoster] = useState<string>();
  const [failedPosters, setFailedPosters] = useState<ReadonlySet<string>>(() => new Set());
  const timeline = useRef({ src: '', elapsed: 0 });

  const playlist = slides.filter(({ src }) => !failed.has(src));
  const current = slides.slice(index).find(({ src }) => !failed.has(src)) ?? playlist[0];
  const next = playlist.length > 1 && current ? playlist[(playlist.indexOf(current) + 1) % playlist.length] : undefined;
  const currentSrc = current?.src;
  const nextSrc = next?.src;
  const stage = transition?.from === currentSrc ? transition?.stage : undefined;
  const currentDrawn = Boolean(currentSrc && statuses[currentSrc]?.drawn);
  const currentPlaying = Boolean(currentSrc && statuses[currentSrc]?.playing);
  const incomingDrawn = Boolean(stage === 'advance' && nextSrc && statuses[nextSrc]?.drawn);
  const enablePlayback = viewport.visible && tabVisible && !reducedMotion && !blocked && !paused && !pausePlayback;
  const showClips = viewport.seen && !reducedMotion && !blocked;
  const needsStill = !showClips || !(currentDrawn || incomingDrawn);
  const matchingPoster = current?.poster ?? slides[index]?.poster ?? still;
  const fallbackPoster = loadedPoster && !failedPosters.has(loadedPoster) ? loadedPoster : undefined;
  const poster = needsStill && matchingPoster && !failedPosters.has(matchingPoster)
    ? matchingPoster
    : fallbackPoster;
  const hasPoster = Boolean(poster && loadedPoster === poster);

  useEffect(() => {
    const element = container.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      setViewport((previous) => ({ visible: entry.isIntersecting, seen: previous.seen || entry.isIntersecting }));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery);
    const syncTab = () => setTabVisible(!document.hidden);
    const syncMotion = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setStatuses({});
    };
    document.addEventListener('visibilitychange', syncTab);
    preference.addEventListener('change', syncMotion);
    return () => {
      document.removeEventListener('visibilitychange', syncTab);
      preference.removeEventListener('change', syncMotion);
    };
  }, []);

  const updateStatus = useCallback((src: string, change: ClipStatus) => {
    setStatuses((previous) => {
      const status = previous[src];
      const nextStatus = { ...status, ...change };
      return status?.playing === nextStatus.playing && status?.drawn === nextStatus.drawn
        ? previous
        : { ...previous, [src]: nextStatus };
    });
  }, []);

  const handleFailure = useCallback((src: string, autoplayBlocked = false) => {
    if (autoplayBlocked) {
      setBlocked(true);
      return;
    }
    setFailed((previous) => previous.has(src) ? previous : new Set([...previous, src]));
  }, []);

  useEffect(() => {
    if (!enablePlayback || !currentSrc || !nextSrc || !currentDrawn || !currentPlaying || stage === 'advance') return;
    if (timeline.current.src !== currentSrc) timeline.current = { src: currentSrc, elapsed: 0 };

    const progress = timeline.current;
    const started = window.performance.now();
    const target = stage === 'preload' ? slideDuration : preloadAfter;
    const nextStage = stage === 'preload' ? 'advance' : 'preload';
    const timeout = window.setTimeout(() => {
      setTransition({ from: currentSrc, stage: nextStage });
    }, Math.max(0, target - progress.elapsed));

    return () => {
      progress.elapsed += window.performance.now() - started;
      window.clearTimeout(timeout);
    };
  }, [enablePlayback, currentSrc, currentDrawn, currentPlaying, nextSrc, stage]);

  useEffect(() => {
    if (!enablePlayback || !incomingDrawn || !currentSrc || !nextSrc) return;
    const timeout = window.setTimeout(() => {
      timeline.current = { src: nextSrc, elapsed: fadeDuration };
      setIndex(slides.findIndex(({ src }) => src === nextSrc));
      setTransition(null);
      setStatuses((previous) => {
        const remaining = { ...previous };
        delete remaining[currentSrc];
        return remaining;
      });
    }, fadeDuration);

    return () => window.clearTimeout(timeout);
  }, [enablePlayback, currentSrc, nextSrc, incomingDrawn, slides]);

  const layers = [];
  if (current) layers.push({ ...current, incoming: false });
  if (stage && next) layers.push({ ...next, incoming: true });
  const visibleSrc = incomingDrawn ? nextSrc : currentSrc;

  return (
    <div className={`video-carousel ${className}`} ref={container}>
      {(viewport.seen || still) && poster && (
        <img
          key={poster}
          className="video-carousel-poster"
          data-shown={hasPoster}
          src={poster}
          alt=""
          decoding="async"
          onLoad={() => setLoadedPoster(poster)}
          onError={() => setFailedPosters((previous) => new Set([...previous, poster]))}
        />
      )}
      {!hero && !hasPoster && !(showClips && (currentDrawn || incomingDrawn)) && (fallback === undefined ? <span className="video-placeholder">{t('Video tez orada qo‘shiladi')}</span> : fallback)}
      {showClips && layers.map(({ src, objectPosition, incoming }) => (
        <VideoLayer
          key={src}
          src={src}
          objectPosition={objectPosition}
          playing={enablePlayback && (!incoming || stage === 'advance')}
          preload={enablePlayback}
          drawn={Boolean(statuses[src]?.drawn)}
          shown={incoming ? incomingDrawn : currentDrawn}
          incoming={incoming}
          onStatus={updateStatus}
          onFailure={handleFailure}
        />
      ))}
      {showIndicators && showClips && (currentDrawn || incomingDrawn) && (
        <div className="video-carousel-controls">
          {playlist.length > 1 && (
            <span className="video-carousel-progress" aria-hidden="true">
              {playlist.map(({ src }) => (
                <span key={src} data-active={src === visibleSrc} />
              ))}
            </span>
          )}
          <button
            className="video-carousel-pause"
            type="button"
            aria-label={t("Video harakatini to‘xtatish")}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <Pause size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
