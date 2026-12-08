import { useState } from 'react';
import { roomDetails } from '../../config/rooms';
import { useLanguage } from '../../i18n/LanguageContext';

export function RoomVisual({ id, name, compact = false }: { id: string; name: string; compact?: boolean }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const image = roomDetails[id]?.image;
  return <span className="room-visual" data-room={id} data-loaded={status === 'loaded'}>
    <span className="room-arches" aria-hidden="true"><i /><i /><i /></span>
    {image && status !== 'failed' && (
      <img src={image} alt={compact ? '' : name} loading="lazy" decoding="async" onLoad={() => setStatus('loaded')}
        onError={() => setStatus('failed')} />
    )}
    {(!image || status === 'failed') && <small className="room-placeholder">{t('Vaqtinchalik tasvir')}</small>}
  </span>;
}
