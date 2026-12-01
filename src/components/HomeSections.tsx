import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { foodVideos } from '../config/media';
import { orderConfig } from '../config/order';
import { restaurant } from '../config/restaurant';
import { ease } from './Hero';
import { VideoCarousel } from './VideoCarousel';

export function HomeSections() {
  const reducedMotion = useReducedMotion();
  const deliveryConfirmed = orderConfig.deliveryEnabled && orderConfig.deliveryConfirmed;
  const reveal = {
    initial: reducedMotion ? false as const : { opacity: 0, y: 8 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: reducedMotion ? 0 : 0.45, ease },
  };

  return (
    <div className="home-sections">
      <motion.section className="home-menu" id="menyu" tabIndex={-1} aria-labelledby="home-menu-title" {...reveal}>
        <VideoCarousel
          slides={foodVideos}
          fallback={<div className="home-media-still" aria-hidden="true"><span>{restaurant.restaurantName}</span></div>}
        />
        <div className="home-menu-copy">
          <p className="home-eyebrow">Menyu</p>
          <h2 id="home-menu-title">{restaurant.restaurantName} ta’mlari</h2>
          <p>Taomlar va ichimliklar bilan tanishing.</p>
          <Link className="button button-text" to="/menu">Menyuni ochish <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </motion.section>

      <motion.section className="home-reservation" aria-labelledby="home-reservation-title" {...reveal}>
        <div className="home-reservation-copy">
          <p className="home-eyebrow">Stol band qilish</p>
          <h2 id="home-reservation-title">Tashrifingizni rejalashtiring</h2>
          <p>Sana, vaqt va mehmonlar sonini tanlab, so‘rov tayyorlang.</p>
          <Link className="button" to="/reservation">Stol band qilish <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </motion.section>

      <motion.section className="home-delivery" aria-labelledby="home-delivery-title" {...reveal}>
        <div>
          <p className="home-eyebrow">Buyurtma</p>
          <h2 id="home-delivery-title">{deliveryConfirmed ? 'Yetkazib berish' : 'Yetkazib berish imkoniyati'}</h2>
        </div>
        <div className="home-delivery-copy">
          <p>{deliveryConfirmed ? 'Yetkazib berish uchun buyurtmangizni tayyorlang.' :
            'Yetkazib berish va olib ketish tafsilotlarini ko‘ring.'}</p>
          <Link className="button button-text" to="/delivery">Buyurtma sahifasini ochish <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </motion.section>
    </div>
  );
}
