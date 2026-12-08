import { useLanguage } from '../../i18n/LanguageContext';
import { getAboutImage } from '../../config/media';
import { AboutFeatureGrid } from './AboutFeatureGrid';
import './about.css';

export const aboutSectionHash = '#restoran-haqida';

export function AboutSection() {
  const { t } = useLanguage();
  const interior = getAboutImage('restaurant-interior');

  return (
    <section className="about-section" id={aboutSectionHash.slice(1)} tabIndex={-1} aria-labelledby="about-title">
      <div className="about-intro">
        <img
          className="about-main-image"
          src={interior ?? '/images/menu/06_ribeye_steak.jpg'}
          alt={interior ? t("Iliq yoritilgan zamonaviy restoran interyeri") : t("Sabzavotlar bilan tortilgan ribay steyk")}
          loading="lazy"
          decoding="async"
        />
        <div className="about-copy">
          <p className="home-eyebrow">{t("TAVRENO HAQIDA")}</p>
          <h2 id="about-title">{t("Taom, muhit va mehmondo‘stlik bir joyda")}</h2>
          <p>{t("TAVRENO — zamonaviy taomlar, iliq muhit va puxta xizmatni birlashtirgan restoran. Har bir taomning ta’mi, taqdimoti va mehmon taassurotiga alohida e’tibor beramiz.")}</p>
          <p>{t("Menyuda klassik taomlar va turli mamlakatlar oshxonasidan ilhomlangan tanlovlar bor.")}</p>
        </div>
      </div>
      <AboutFeatureGrid />
    </section>
  );
}
