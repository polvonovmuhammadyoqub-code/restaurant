import { useLanguage } from '../i18n/LanguageContext';
import { ArrowDown, ArrowRight, MessageSquareText, Phone } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { heroVideos } from '../config/media';
import { restaurant, restaurantPhoneHref } from '../config/restaurant';
import { InstagramFollow } from './InstagramFollow';
import { VideoCarousel } from './VideoCarousel';
import './home.css';

export const ease = [0.22, 1, 0.36, 1] as const;

const MotionLink = motion.create(Link);
const revealSequence: Variants = {
  shown: { transition: { staggerChildren: 0.045 } },
};
const revealItem: Variants = {
  hidden: { opacity: 0, y: 6 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.32, ease } },
};

export function Hero({ revealed }: { revealed: boolean }) {
  const { t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const variants = reducedMotion ? undefined : revealItem;

  return (
    <section className="hero">
      <VideoCarousel slides={heroVideos} hero />
      <motion.div
        className="hero-inner"
        variants={reducedMotion ? undefined : revealSequence}
        initial={reducedMotion || revealed ? false : 'hidden'}
        animate={revealed ? 'shown' : 'hidden'}
        inert={!revealed}
      >
        <h1>
          <motion.span className="hero-wordmark" variants={variants}>{restaurant.restaurantName}</motion.span>
          <motion.span className="hero-subtitle" variants={variants}>{restaurant.subtitle}</motion.span>
        </h1>
        <motion.p variants={variants}>{t(restaurant.description)}</motion.p>
        <div className="hero-actions">
          <MotionLink variants={variants} className="button button-primary" to="/menu">{t("Menyuni ko‘rish")} <ArrowRight size={17} aria-hidden="true" /></MotionLink>
          <MotionLink variants={variants} className="button" to="/reservation">{t("Stol band qilish")}</MotionLink>
          {restaurantPhoneHref && (
            <motion.a
              variants={variants}
              className="button hero-delivery-button"
              href={restaurantPhoneHref}
              aria-label={t("Yetkazib berish uchun qo‘ng‘iroq qilish")}
            >{t("Yetkazib berish")} <Phone size={17} aria-hidden="true" />
            </motion.a>
          )}
          <InstagramFollow variants={variants} />
        </div>
      </motion.div>
      <a className="hero-feedback-link" href="#feedback-title" aria-label={t("Fikr va mulohazalar bo‘limiga o‘tish")}>
        <MessageSquareText size={17} aria-hidden="true" />
        <span>{t("Fikr va mulohazalar")}</span>
        <ArrowDown size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
