import { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reservationConfig } from '../../config/reservation';
import { roomDetails } from '../../config/rooms';
import { useLanguage } from '../../i18n/LanguageContext';
import { RoomVisual } from './RoomVisual';
import './rooms.css';

export function RoomGallery() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const rooms = [reservationConfig.halls[1], reservationConfig.halls[0], reservationConfig.halls[2]];
  const room = rooms[active];

  function move(step: number) {
    setActive((index) => (index + step + rooms.length) % rooms.length);
  }

  return <section className="room-gallery" aria-labelledby="room-gallery-title">
    <header>
      <h2 id="room-gallery-title">{t('Restoran atmosferasi')}</h2>
      <p>{t('Har bir uchrashuv uchun o‘ziga xos muhit.')}</p>
      <p className="room-gallery-disclaimer">Namuna interyer fotosuratlari — TAVRENO xonalarining haqiqiy suratlari emas.</p>
    </header>
    <div className="room-gallery-grid">
      {rooms.map(({ id, name }, index) => (
        <article className="room-gallery-card" key={id}>
          <button className="room-enlarge" type="button" aria-label={`${t('Tasvirni ochish')}: ${t(name)}`}
            onClick={() => { setActive(index); dialog.current?.showModal(); }}>
            <RoomVisual id={id} name={t(name)} />
            <span className="room-expand-icon"><Maximize2 size={17} aria-hidden="true" /></span>
          </button>
          <div className="room-gallery-copy">
            <h3>{t(name)}</h3>
            <p>{t(roomDetails[id].description)}</p>
            {roomDetails[id].source && <a href={roomDetails[id].source} target="_blank" rel="noopener noreferrer" className="room-photo-credit">Foto: {roomDetails[id].credit}</a>}
            <Link className="button button-text" to={`/reservation?room=${id}`}>
              {t('Band qilish')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </div>
    <dialog className="room-dialog" ref={dialog} aria-labelledby="room-dialog-title"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}>
      <div className="room-dialog-panel">
        <header><h3 id="room-dialog-title">{t(room.name)}</h3>
          <button autoFocus type="button" className="room-icon-button" aria-label={t('Yopish')}
            onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        </header>
        <RoomVisual key={room.id} id={room.id} name={t(room.name)} />
        <div className="room-dialog-actions">
          <button type="button" className="room-icon-button" aria-label={t('Oldingi tasvir')} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <span aria-live="polite">{active + 1} / {rooms.length}</span>
          <button type="button" className="room-icon-button" aria-label={t('Keyingi tasvir')} onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  </section>;
}
