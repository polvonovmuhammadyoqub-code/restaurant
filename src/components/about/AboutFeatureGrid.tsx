import { useLanguage } from '../../i18n/LanguageContext';
import { getAboutImage } from '../../config/media';

const features = [
  {
    image: 'chef-mahorati',
    alt: 'Taom tayyorlayotgan shef',
    fallback: '09_grilled_salmon.jpg',
    title: 'Shef mahorati',
    description: 'Har bir taom masalliq tanlashdan tortib yakuniy bezakgacha puxta tayyorlanadi.',
  },
  {
    image: 'oltin-set',
    alt: 'Sabzavot va ko‘katlar bilan tortilgan go‘shtli taom',
    fallback: '07_filet_mignon.jpg',
    title: 'Oltin Set',
    description: 'Maxsus uchrashuvlar va kechki ovqat uchun tanlangan taomlar to‘plami.',
  },
  {
    image: 'silk-road-dinner',
    alt: 'Grilda tayyorlanayotgan taomlar',
    fallback: '12_pad_thai.jpg',
    title: 'Silk Road Dinner',
    description: 'Sharq va zamonaviy xalqaro oshxona ruhini birlashtirgan ta’m tajribasi.',
  },
  {
    image: 'royal-tasting',
    alt: 'Dasturxonga tortilgan sabzavot va go‘shtli taom',
    fallback: '15_burrata_and_tomato.jpg',
    title: 'Royal Tasting',
    description: 'Bir stol atrofida turli taomlarni tatib ko‘rish uchun maxsus tanlov.',
  },
  {
    image: 'tavreno-chef-counter',
    alt: 'Iliq yorug‘likdagi ochiq oshxona peshtaxtasi',
    title: 'Ochiq oshxona',
    description: 'Taom tayyorlash jarayonini ko‘rish mumkin bo‘lgan ochiq oshxona muhiti.',
  },
];

export function AboutFeatureGrid() {
  const { t } = useLanguage();
  return (
    <ul className="about-grid" aria-label={t("TAVRENO tajribasi")}>
      {features.map(({ image, alt, fallback, title, description }) => {
        const localImage = getAboutImage(image);
        const src = localImage ?? (fallback && `/images/menu/${fallback}`);
        if (!src) return null;

        return (
          <li className="about-feature" key={image} data-counter={!fallback}>
            <img src={src} alt={localImage ? t(alt) : ''} loading="lazy" decoding="async" />
            <div>
              <h3>{t(title)}</h3>
              <p>{t(description)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
