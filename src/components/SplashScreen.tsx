import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { restaurant } from '../config/restaurant';

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {show && (
        <motion.div className="splash" aria-hidden="true" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="splash-signature">
            <motion.span
              className="splash-wordmark"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >{restaurant.restaurantName}</motion.span>
            <motion.span
              className="splash-subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12, duration: 0.25 }}
            >{restaurant.subtitle}</motion.span>
            <motion.div
              className="splash-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
