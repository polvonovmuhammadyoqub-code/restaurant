import { getAboutImage } from '../../config/media';
import { AboutFeatureGrid } from './AboutFeatureGrid';
import './about.css';

export const aboutSectionHash = '#restoran-haqida';

export function AboutSection() {
  const interior = getAboutImage('restaurant-interior');

  return (
    <section className="about-section" id={aboutSectionHash.slice(1)} tabIndex={-1} aria-labelledby="about-title">
      <div className="about-intro">
        <img
          className="about-main-image"
          src={interior ?? '/images/menu/06_ribeye_steak.jpg'}
          alt={interior ? 'Iliq yoritilgan zamonaviy restoran interyeri' : 'Sabzavotlar bilan tortilgan ribay steyk'}
          loading="lazy"
          decoding="async"
        />
        <div className="about-copy">
          <p className="home-eyebrow">TAVRENO HAQIDA</p>
          <h2 id="about-title">Taom, muhit va mehmondo‘stlik bir joyda</h2>
          <p>TAVRENO — zamonaviy taomlar, iliq muhit va puxta xizmatni birlashtirgan restoran. Har bir taomning ta’mi, taqdimoti va mehmon taassurotiga alohida e’tibor beramiz.</p>
          <p>Menyuda klassik taomlar va turli mamlakatlar oshxonasidan ilhomlangan tanlovlar bor.</p>
        </div>
      </div>
      <AboutFeatureGrid />
    </section>
  );
}
