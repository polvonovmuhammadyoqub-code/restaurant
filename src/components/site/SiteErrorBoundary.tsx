import { Component, type ReactNode } from 'react';
import { restaurant } from '../../config/restaurant';

export class SiteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <section className="site-message">
        <p className="site-message-brand">{restaurant.restaurantName}</p>
        <h1>Sahifani ochib bo‘lmadi</h1>
        <p>Sahifani yangilab, yana urinib ko‘ring.</p>
        <a className="button button-primary" href="/">Bosh sahifaga qaytish</a>
      </section>
    );
  }
}
