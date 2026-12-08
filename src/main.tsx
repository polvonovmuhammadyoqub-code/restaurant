import { lazy, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/manrope';
import { Navigation } from './components/Navigation';
import { HomePage } from './components/HomePage';
import { aboutSectionHash } from './components/about/AboutSection';
import { NotFound } from './components/site/NotFound';
import { SiteErrorBoundary } from './components/site/SiteErrorBoundary';
import { SiteFooter } from './components/site/SiteFooter';
import { testMenu } from './data/menu';
import { CartProvider } from './features/cart/CartContext';
import { LanguageProvider } from './i18n/LanguageProvider';
import { useLanguage } from './i18n/LanguageContext';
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
      const smooth = hash === aboutSectionHash && previousPath.current === pathname &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      anchor.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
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
  const { t } = useLanguage();
  return (
    <div className="route-placeholder" role="status">
      <span className="visually-hidden">{t('Sahifa ochilmoqda')}</span>
      <span aria-hidden="true" />
      <span aria-hidden="true" />
    </div>
  );
}

function App() {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const viewport = window.visualViewport;
    if (pathname !== '/reservation' || !viewport) return;
    const sync = () => {
      const active = document.activeElement;
      const editing = active instanceof HTMLElement && Boolean(active.closest('.reserve-form')) &&
        active.matches('input:not([type="radio"]), textarea');
      document.documentElement.toggleAttribute('data-reservation-keyboard', editing &&
        viewport.scale < 1.1 && window.innerHeight - viewport.height > 120);
    };
    viewport.addEventListener('resize', sync);
    sync();
    return () => {
      viewport.removeEventListener('resize', sync);
      document.documentElement.removeAttribute('data-reservation-keyboard');
    };
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">{t('Asosiy mazmunga o‘tish')}</a>
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<RoutePlaceholder />}>
          <RouteContent>
            <SiteErrorBoundary key={pathname}>
              <Routes>
                <Route path="/" element={<HomePage />} />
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
      <SiteFooter />
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <SiteErrorBoundary>
    <LanguageProvider>
      <BrowserRouter>
      <CartProvider key={testMenu ? 'preview' : 'live'} preview={Boolean(testMenu)}>
        <App />
      </CartProvider>
      </BrowserRouter>
    </LanguageProvider>
  </SiteErrorBoundary>,
);
