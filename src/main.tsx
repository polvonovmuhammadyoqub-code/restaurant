import { lazy, Suspense, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/manrope';
import { Brand, Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { HomeSections } from './components/HomeSections';
import { NotFound } from './components/site/NotFound';
import { SiteErrorBoundary } from './components/site/SiteErrorBoundary';
import { SplashScreen } from './components/SplashScreen';
import { testMenu } from './data/menu';
import { CartProvider } from './features/cart/CartContext';
import './styles.css';

const MenuPage = lazy(() => import('./components/MenuPage').then(({ MenuPage }) => ({ default: MenuPage })));
const CartPage = lazy(() => import('./components/cart/CartPage').then(({ CartPage }) => ({ default: CartPage })));
const DeliveryPage = lazy(() => import('./components/order/DeliveryPage').then(({ DeliveryPage }) => ({ default: DeliveryPage })));
const ReservationPage = lazy(() => import('./components/reservation/ReservationPage').then(({ ReservationPage }) => ({ default: ReservationPage })));

function RouteContent({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const previousPath = useRef<string>(undefined);

  useLayoutEffect(() => {
    const anchor = hash && document.getElementById(hash.slice(1));
    if (anchor) {
      anchor.scrollIntoView({ block: 'start' });
      anchor.focus({ preventScroll: true });
    } else if (previousPath.current !== pathname) {
      window.scrollTo(0, 0);
      if (previousPath.current !== undefined) {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }
    }
    previousPath.current = pathname;
  }, [pathname, hash]);

  return <div className="route-content" key={pathname}>{children}</div>;
}

function RoutePlaceholder() {
  return (
    <div className="route-placeholder" role="status">
      <span className="visually-hidden">Sahifa ochilmoqda</span>
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </div>
  );
}

function App() {
  const { pathname } = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      {pathname === '/' && <SplashScreen />}
      <a className="skip-link" href="#main-content">Asosiy mazmunga o‘tish</a>
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<RoutePlaceholder />}>
          <RouteContent>
            <SiteErrorBoundary key={pathname}>
              <Routes>
                <Route path="/" element={<><Hero /><HomeSections /></>} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/delivery" element={<DeliveryPage />} />
                <Route path="/reservation" element={<ReservationPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </SiteErrorBoundary>
          </RouteContent>
        </Suspense>
      </main>
      <footer><Link className="brand-link" to="/"><Brand /></Link></footer>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <SiteErrorBoundary>
    <BrowserRouter>
      <CartProvider key={testMenu ? 'preview' : 'live'} preview={Boolean(testMenu)}>
        <App />
      </CartProvider>
    </BrowserRouter>
  </SiteErrorBoundary>,
);
