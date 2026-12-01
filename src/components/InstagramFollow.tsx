import { ArrowUpRight } from 'lucide-react';
import { restaurantInstagramLink } from '../config/restaurant';
import { InstagramIcon } from './contact/InstagramIcon';

export function InstagramFollow() {
  if (!restaurantInstagramLink) return null;

  return (
    <section className="instagram-follow" aria-label="Instagram">
      <a className="button instagram-follow-link" {...restaurantInstagramLink}>
        <InstagramIcon size={17} />
        Instagram’da kuzating
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
