import { useLanguage } from '../../i18n/LanguageContext';
import { ArrowUpRight, Phone } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { restaurantPhoneHref } from '../../config/restaurant';
import { testMenu } from '../../data/menu';
import { useCart } from '../../features/cart/CartContext';
import { CartEmpty } from '../cart/CartEmpty';
import { OrderFlow } from './OrderFlow';
import './delivery-contact.css';

export function DeliveryPage() {
  const { t } = useLanguage();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  return (
    <section className="cart-page" aria-labelledby="order-title">
      <header className="cart-head">
        <div>
          <h1 id="order-title">{t("Buyurtma")}</h1>
          {testMenu && itemCount === 0 && <p>{t("Test menyu ·")} {testMenu.restaurant.name}</p>}
        </div>
      </header>
      {restaurantPhoneHref && (
        <section className="delivery-contact" aria-labelledby="delivery-contact-title">
          <div>
            <h2 id="delivery-contact-title">{t("Yetkazib berish")}</h2>
            <p>{t("Onlayn buyurtma hali ulanmagan.")}</p>
          </div>
          <div className="delivery-contact-actions">
            <a className="button button-primary" href={restaurantPhoneHref}>
              <Phone size={17} aria-hidden="true" />{t("Qo‘ng‘iroq qilib buyurtma berish")} </a>
            <Link className="button" to="/menu">{t("Menyuni ko‘rish")} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
      {itemCount > 0 && <OrderFlow onBack={() => navigate('/cart')} />}
      {itemCount === 0 && !restaurantPhoneHref && <CartEmpty />}
    </section>
  );
}
