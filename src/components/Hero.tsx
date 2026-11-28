import { ArrowDown, ArrowUpRight, Camera, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { heroVideos } from '../config/media';
import { restaurant } from '../config/restaurant';
import { VideoCarousel } from './VideoCarousel';

export const ease = [0.22, 1, 0.36, 1] as const;

export function ContactLinks() {
  return (
    <div className="contact-links">
      {restaurant.instagram ?
        <a href={restaurant.instagram}><Camera size={16} />Instagram</a> :
        <span aria-disabled="true"><Camera size={16} />Instagram</span>}
      {restaurant.phone ?
        <a href={`tel:${restaurant.phone}`}><Phone size={15} />Telefon</a> :
        <span aria-disabled="true"><Phone size={15} />Telefon</span>}
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero">
      <VideoCarousel slides={heroVideos} hero />
      <div className="hero-frame" aria-hidden="true" />
      <div className="hero-inner">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease }}>
          <h1>{restaurant.restaurantName}<span>{restaurant.subtitle}</span></h1>
          <p>{restaurant.description}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease }}>
          <div className="hero-actions">
            <Link className="button button-primary" to="/menu">Menyu <ArrowUpRight size={16} /></Link>
            <Link className="button" to="/reservation">Stol band qilish</Link>
            <Link className="button" to="/delivery">Yetkazib berish</Link>
          </div>
          <ContactLinks />
        </motion.div>
      </div>
      <a className="hero-scroll" href="#menyu" aria-label="Menyu bo‘limiga o‘tish"><ArrowDown size={18} /></a>
    </section>
  );
}
