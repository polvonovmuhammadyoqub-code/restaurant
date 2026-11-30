import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/manrope';
import { Brand, Navigation } from './components/Navigation';
import { CartEmpty, CartPage } from './components/cart/CartPage';
import { OrderFlow } from './components/order/OrderFlow';
import { Hero } from './components/Hero';
import { HomeSections } from './components/HomeSections';
import { MenuPage } from './components/MenuPage';
import { SplashScreen } from './components/SplashScreen';
import { testMenu } from './data/menu';
import { CartProvider, useCart } from './features/cart/CartContext';
import './styles.css';

const pages = [
  { path: '/reservation', title: 'Stol band qilish', description: 'Onlayn stol band qilish imkoniyati tez orada ochiladi.' },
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

function DeliveryPage() {
  const { itemCount } = useCart();
  const navigate = useNavigate();
  return (
    <section className="cart-page" aria-labelledby="order-title">
      <header className="cart-head">
        <div>
          <h1 id="order-title">Buyurtma</h1>
          {testMenu && itemCount === 0 && <p>Test menyu · {testMenu.restaurant.name}</p>}
        </div>
      </header>
      {itemCount > 0 ? <OrderFlow onBack={() => navigate('/cart')} /> : <CartEmpty />}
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
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          {pages.map(({ path, ...page }) => <Route key={path} path={path} element={<Page {...page} />} />)}
          <Route path="*" element={<Page title="Sahifa topilmadi" description="Bu manzilda sahifa mavjud emas." />} />
        </Routes>
      </main>
      <footer><Link className="brand-link" to="/"><Brand /></Link></footer>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <CartProvider key={testMenu ? 'preview' : 'live'} preview={Boolean(testMenu)}>
      <App />
    </CartProvider>
  </BrowserRouter>,
);
