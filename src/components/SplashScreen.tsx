import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Brand } from './Navigation';

const storageKey = 'sofra-intro';

export function SplashScreen() {
  const reduceMotion = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(storageKey);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // The intro can still finish if storage is unavailable.
    }
    const timer = window.setTimeout(() => setShow(false), 1050);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && !reduceMotion && (
        <motion.div className="splash" aria-hidden="true" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <Brand />
            <motion.div className="splash-line" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8 }} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
