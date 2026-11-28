import { ArrowUpRight, CalendarDays, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { foodVideos } from '../config/media';
import { restaurant } from '../config/restaurant';
import { ContactLinks, ease } from './Hero';
import { VideoCarousel } from './VideoCarousel';

function SectionHeading({ title, children }: { title: string; children: string }) {
  return <><h2>{title}</h2><p>{children}</p></>;
}

export function HomeSections() {
  return (
    <div className="home-sections">
      <motion.section className="feature" id="menyu" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <div className="feature-copy">
          <SectionHeading title={`${restaurant.restaurantName} menyusi`}>Taomlar va ichimliklar ro‘yxati tez orada shu yerda paydo bo‘ladi.</SectionHeading>
          <Link className="button" to="/menu">Menyuni ochish <ArrowUpRight size={16} /></Link>
        </div>
        <VideoCarousel slides={foodVideos} />
      </motion.section>
      <motion.div className="service-grid" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <section>
          <CalendarDays size={24} strokeWidth={1.4} />
          <SectionHeading title="Stol band qilish">Uchrashuv yoki oilaviy oqshom uchun stol band qilish sahifasi.</SectionHeading>
          <Link className="button" to="/reservation">Band qilish <ArrowUpRight size={16} /></Link>
        </section>
        <section>
          <Truck size={24} strokeWidth={1.4} />
          <SectionHeading title="Yetkazib berish">Buyurtma berish imkoniyati tez orada ochiladi.</SectionHeading>
          <Link className="button" to="/delivery">Yetkazib berish <ArrowUpRight size={16} /></Link>
        </section>
      </motion.div>
      <section className="contact-section" id="boglanish">
        <SectionHeading title="Bog‘lanish">{restaurant.address ?? 'Aloqa ma’lumotlari tez orada qo‘shiladi.'}</SectionHeading>
        {restaurant.workingHours && <p>{restaurant.workingHours}</p>}
        {restaurant.mapUrl && <a className="button" href={restaurant.mapUrl}>Xaritada ko‘rish</a>}
        <ContactLinks />
      </section>
    </div>
  );
}
