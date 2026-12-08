import { useLanguage } from '../../i18n/LanguageContext';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="site-message">
      <p className="site-message-brand" aria-hidden="true">404</p>
      <h1>{t("Sahifa topilmadi")}</h1>
      <p>{t("Bu manzilda sahifa mavjud emas.")}</p>
      <Link className="button button-primary" to="/">{t("Bosh sahifaga qaytish")} <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
