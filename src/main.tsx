import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/manrope';
import { Brand, Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { HomeSections } from './components/HomeSections';
import { SplashScreen } from './components/SplashScreen';
import './styles.css';

const pages = [
  { path: '/menu', title: 'Menyu', description: 'Taomlar va ichimliklar ro‘yxati tez orada qo‘shiladi.' },
  { path: '/reservation', title: 'Stol band qilish', description: 'Onlayn stol band qilish imkoniyati tez orada ochiladi.' },
  { path: '/cart', title: 'Savat', description: 'Savatingiz hozircha bo‘sh.', link: '/menu', label: 'Menyuni ochish' },
  { path: '/delivery', title: 'Yetkazib berish', description: 'Yetkazib berish va buyurtma tafsilotlari tez orada e’lon qilinadi.' },
];

function Page({ title, description, link = '/', label = 'Bosh sahifaga qaytish' }: {
  title: string; description: string; link?: string; label?: string;
}) {
  return (
    <section className="page">
      <h1>{title}</h1>
      <p>{description}</p>
      <Link className="button" to={link}>{label}<ArrowUpRight size={16} /></Link>
    </section>
  );
}

function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion="user">
      <SplashScreen />
      <Navigation />
      <main>
        <Routes>
          <Route path="/" element={<><Hero /><HomeSections /></>} />
          {pages.map(({ path, ...page }) => <Route key={path} path={path} element={<Page {...page} />} />)}
          <Route path="*" element={<Page title="Sahifa topilmadi" description="Bu manzilda sahifa mavjud emas." />} />
        </Routes>
      </main>
      <footer><Link className="brand-link" to="/"><Brand /></Link></footer>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);
