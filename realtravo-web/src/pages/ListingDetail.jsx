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
        <p className="muted">{categoryLabel(l.category)}{l.region ? ` · ${l.region}` : ''}{l.country ? ` · ${l.country}` : ''}</p>
        <div className="row">
          <span><span className="star">★</span> {Number(l.rating_avg || 0).toFixed(1)} ({l.rating_count || 0})</span>
          {l.from_price != null && <span className="price">from {money(l.from_price)}</span>}
        </div>
      </div>
    </Link>
  );
}