import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FeedbackSection } from './FeedbackSection';
import { Hero } from './Hero';
import { RoomGallery } from './gallery/RoomGallery';
import { HomeSections } from './HomeSections';
import { SplashScreen } from './SplashScreen';
import { AboutSection } from './about/AboutSection';

const storageKey = 'sofra-intro';
let visitedHome = false;

function shouldPlayIntro() {
  if (visitedHome || window.location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(storageKey);
  } catch {
    return true;
  }
}

export function HomePage() {
  const reducedMotion = useReducedMotion();
  const [introPending, setIntroPending] = useState(shouldPlayIntro);
  const introActive = introPending && !reducedMotion;

  useEffect(() => {
    visitedHome = true;
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // The in-memory flag covers repeat navigation when storage is unavailable.
    }
  }, []);

  return (
    <>
      {introActive && <SplashScreen onComplete={() => setIntroPending(false)} />}
      <Hero revealed={!introActive} />
      <FeedbackSection />
      <AboutSection />
      <RoomGallery />
      <HomeSections />
    </>
  );
}
