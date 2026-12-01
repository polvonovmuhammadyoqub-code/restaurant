import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { heroVideos } from '../config/media';
import { restaurant } from '../config/restaurant';
import { ContactActions } from './contact/ContactActions';
import { VideoCarousel } from './VideoCarousel';
import './home.css';

export const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="hero">
      <VideoCarousel slides={heroVideos} hero />
      <motion.div
        className="hero-inner"
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease }}
      >
        <h1>{restaurant.restaurantName}<span>{restaurant.subtitle}</span></h1>
        <p>{restaurant.description}</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/menu">Menyuni ko‘rish <ArrowRight size={17} aria-hidden="true" /></Link>
          <Link className="button" to="/reservation">Stol band qilish</Link>
          <Link className="button button-text" to="/delivery">Yetkazib berish <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ContactActions />
      </motion.div>
      <a className="hero-scroll" href="#menyu" aria-label="Menyu bo‘limiga o‘tish"><ArrowDown size={19} aria-hidden="true" /></a>
    </section>
  );
}
