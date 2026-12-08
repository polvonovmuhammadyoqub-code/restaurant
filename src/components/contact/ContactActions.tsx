import { useLanguage } from '../../i18n/LanguageContext';
import { MessageCircle, Phone, Send } from 'lucide-react';
import { restaurant, restaurantInstagramLink, restaurantPhoneDisplay, restaurantPhoneHref } from '../../config/restaurant';
import { InstagramIcon } from './InstagramIcon';
import './contact.css';

const messages = [
  { label: 'Telegram', url: restaurant.telegram, Icon: Send },
  { label: 'WhatsApp', url: restaurant.whatsapp, Icon: MessageCircle },
];

export const hasContactActions = Boolean(restaurantPhoneHref || restaurantInstagramLink || messages.some(({ url }) => url));

export function ContactActions({ className }: { className?: string }) {
  const { t } = useLanguage();
  if (!hasContactActions) return null;

  return (
    <div className={className ? `contact-links ${className}` : 'contact-links'} role="group" aria-label={t("Aloqa usullari")}>
      {restaurantPhoneHref && (
        <a href={restaurantPhoneHref} aria-label={`${t('Qo‘ng‘iroq qilish')} ${restaurantPhoneDisplay}`}>
          <Phone size={17} strokeWidth={1.5} aria-hidden="true" />
          {restaurantPhoneDisplay}
        </a>
      )}
      {restaurantInstagramLink && (
        <a {...restaurantInstagramLink}>
          <InstagramIcon size={17} />
          Instagram
        </a>
      )}
      {messages.map(({ label, url, Icon }) => url && (
        <a key={label} href={url}>
          <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}
