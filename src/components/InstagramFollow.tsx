import { ArrowUpRight } from 'lucide-react';
import { motion, type Variants } from 'framer-motion';
import { restaurantInstagramLink } from '../config/restaurant';
import { InstagramIcon } from './contact/InstagramIcon';

export function InstagramFollow({ variants }: { variants?: Variants }) {
  if (!restaurantInstagramLink) return null;

  return (
    <motion.a
      variants={variants}
      className="button instagram-follow-link"
      {...restaurantInstagramLink}
      aria-label="Instagram’da kuzatish"
    >
      <InstagramIcon size={17} />
      Instagram’da kuzating
      <ArrowUpRight size={16} aria-hidden="true" />
    </motion.a>
  );
}
