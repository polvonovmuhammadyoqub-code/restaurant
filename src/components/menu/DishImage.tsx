import { useState } from 'react';
import { Utensils } from 'lucide-react';
import './dish-image.css';

export function DishImage({ image }: { image: string | null }) {
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const source = image && image !== failed ? image : null;
  const loading = Boolean(source && loaded !== source);

  return (
    <div className="menu-media" data-image={Boolean(image)} data-loading={loading} aria-hidden="true">
      <div className="menu-media-placeholder"><Utensils size={31} strokeWidth={1} /></div>
      {source && (
        <img
          src={source}
          alt=""
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(source)}
          onError={() => setFailed(source)}
          className={loading ? '' : 'is-loaded'}
        />
      )}
    </div>
  );
}
