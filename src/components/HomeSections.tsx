import { ArrowUpRight, CalendarDays, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { foodVideos } from '../config/media';
import { restaurant } from '../config/restaurant';
import { ContactSection } from './contact/ContactSection';
import { ease } from './Hero';
import { VideoCarousel } from './VideoCarousel';

function SectionHeading({ title, children }: { title: string; children: string }) {
  return <><h2>{title}</h2><p>{children}</p></>;
}

export function HomeSections() {
  return (
    <div className="home-sections">
      <motion.section className="feature" id="menyu" tabIndex={-1} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, ease }}>
        <div className="feature-copy">
          <SectionHeading title={`${restaurant.restaurantName} menyusi`}>Taomlar va ichimliklar bilan tanishing.</SectionHeading>
          <Link className="button" to="/menu">Menyuni ochish <ArrowUpRight size={16} /></Link>
        </div>
        <VideoCarousel slides={foodVideos} />
      </motion.section>
      <motion.div className="service-grid" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <section>
          <CalendarDays size={24} strokeWidth={1.4} />
          <SectionHeading title="Stol band qilish">Tashrifingiz uchun sana, vaqt va mehmonlar sonini belgilang.</SectionHeading>
          <Link className="button" to="/reservation">Band qilish <ArrowUpRight size={16} /></Link>
        </section>
        <section>
          <Truck size={24} strokeWidth={1.4} />
          <SectionHeading title="Yetkazib berish">Buyurtma berish imkoniyati tez orada ochiladi.</SectionHeading>
          <Link className="button" to="/delivery">Yetkazib berish <ArrowUpRight size={16} /></Link>
        </section>
      </motion.div>
      <ContactSection />
    </div>
  );
}
