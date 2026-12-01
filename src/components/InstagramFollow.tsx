import { ArrowUpRight } from 'lucide-react';
import { restaurantInstagramLink } from '../config/restaurant';
import { InstagramIcon } from './contact/InstagramIcon';

export function InstagramFollow() {
  if (!restaurantInstagramLink) return null;

  const handle = new URL(restaurantInstagramLink.href).pathname.split('/').filter(Boolean)[0];

  return (
    <section className="instagram-follow" aria-labelledby="instagram-title">
      <span className="instagram-follow-icon"><InstagramIcon size={25} /></span>
      <div className="instagram-follow-copy">
        <h2 id="instagram-title">Instagram’da bizni kuzating</h2>
        {handle && <p>@{handle}</p>}
      </div>
      <a className="button button-text instagram-follow-link" {...restaurantInstagramLink}>
        Instagram’da kuzatish <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
