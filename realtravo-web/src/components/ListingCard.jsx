import { Link } from 'react-router-dom';
import { categoryLabel, money } from '../lib/format';

export default function ListingCard({ l }) {
  return (
    <Link to={`/listing/${l.id}`} className="card">
      <div className="thumb" style={{ backgroundImage: l.cover ? `url(${l.cover})` : undefined }}>
        <span className="tag">{categoryLabel(l.category)}</span>
      </div>
      <div className="body">
        <h3>{l.title}</h3>
        <p className="muted">{l.location_name || l.region}{l.country ? `, ${l.country}` : ''}</p>
        <div className="row">
          <span>{l.rating_count ? `★ ${Number(l.rating_avg).toFixed(1)} (${l.rating_count})` : 'New'}</span>
          {l.from_price != null && <strong>From {money(l.from_price)}</strong>}
        </div>
      </div>
    </Link>
  );
}
