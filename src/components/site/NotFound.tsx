import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="site-message">
      <p className="site-message-brand" aria-hidden="true">404</p>
      <h1>Sahifa topilmadi</h1>
      <p>Bu manzilda sahifa mavjud emas.</p>
      <Link className="button button-primary" to="/">
        Bosh sahifaga qaytish <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
