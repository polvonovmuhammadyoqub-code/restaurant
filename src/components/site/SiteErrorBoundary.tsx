import { Component, type ReactNode } from 'react';
import { restaurant } from '../../config/restaurant';
import { useLanguage } from '../../i18n/LanguageContext';

function SiteErrorMessage() {
  const { t } = useLanguage();
  return (
    <section className="site-message">
      <p className="site-message-brand">{restaurant.restaurantName}</p>
      <h1>{t('Sahifani ochib bo‘lmadi')}</h1>
      <p>{t('Sahifani yangilab, yana urinib ko‘ring.')}</p>
      <a className="button button-primary" href="/">{t('Bosh sahifaga qaytish')}</a>
    </section>
  );
}

export class SiteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return <SiteErrorMessage />;
  }
}
