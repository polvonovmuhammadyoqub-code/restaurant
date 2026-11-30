import { Camera, MessageCircle, Phone, Send } from 'lucide-react';
import { restaurant } from '../../config/restaurant';
import './contact.css';

const contacts = [
  { label: 'Telefon', url: restaurant.phone && `tel:${restaurant.phone}`, Icon: Phone },
  { label: 'Instagram', url: restaurant.instagram, Icon: Camera },
  { label: 'Telegram', url: restaurant.telegram, Icon: Send },
  { label: 'WhatsApp', url: restaurant.whatsapp, Icon: MessageCircle },
];

export const hasContactActions = contacts.some(({ url }) => Boolean(url));

export function ContactActions({ className }: { className?: string }) {
  if (!hasContactActions) return null;

  return (
    <div className={className ? `contact-links ${className}` : 'contact-links'} role="group" aria-label="Aloqa usullari">
      {contacts.map(({ label, url, Icon }) => url && (
        <a key={label} href={url}>
          <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}
