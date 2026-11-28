import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ListingCard from '../components/ListingCard';

const CATS = [
  { id: 'hotel', label: 'Hotel', icon: '🛏️', cls: 'c-hotel' },
  { id: 'campsite', label: 'Campsite', icon: '⛺', cls: 'c-camp' },
  { id: 'activity', label: 'Activities & attractions', icon: '📷', cls: 'c-act' },
  { id: 'airbnb', label: 'Airbnb & accommodation', icon: '🏠', cls: 'c-bnb' },
  { id: 'guide', label: 'Guide', icon: '🧭', cls: 'c-guide' },
];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const [top, setTop] = useState([]);
  const [all, setAll] = useState([]);
  const q = params.get('q') || '';
  const category = params.get('category') || '';

  useEffect(() => {
    supabase.from('listing_cards').select('*').order('rating_avg', { ascending: false }).limit(4)
      .then(({ data }) => setTop((data ?? []).filter((listing) => listing.rating_count > 0)));
    supabase.from('listing_cards').select('*').order('is_prioritized', { ascending: false }).limit(60)
      .then(({ data }) => setAll(data ?? []));
  }, []);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };
  const filtered = all.filter((listing) => {
    const matchesCategory = !category || listing.category === category;
    const search = q.trim().toLowerCase();
    const matchesSearch = !search || [
      listing.title, listing.location_name, listing.region, listing.country,
    ].some((value) => value?.toLowerCase().includes(search));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="wrap">
      <section className="hero">
        <h1>Find real places to stay and things to do</h1>
        <p>Hotels, campsites, stays, activities and guided tours from verified hosts.</p>
        <form className="search" onSubmit={(event) => {
          event.preventDefault();
          updateParam('q', event.currentTarget.elements.search.value);
        }}>
          <span aria-hidden="true">🔍</span>
          <input
            name="search"
            value={q}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search places — place, region, country"
            aria-label="Search"
          />
          <button className="btn">Search</button>
        </form>
      </section>

      <nav className="cats" aria-label="Categories">
        {CATS.map((item) => (
          <Link
            key={item.id}
            className="cat"
            to={category === item.id ? '/' : `/?category=${item.id}`}
          >
            <i className={item.cls}>{item.icon}</i>{item.label}
          </Link>
        ))}
      </nav>

      <div className="ctas">
        <Link to="/airport-transfer" className="cta navy"><i>🚗</i><span><b>Airport transfer</b><small>Airport pickup</small></span><span className="go">›</span></Link>
        <Link to="/custom-trip" className="cta orange"><i>🗺️</i><span><b>Custom trip</b><small>Plan your trip</small></span><span className="go">›</span></Link>
      </div>

      {!q && !category && top.length > 0 && (
        <section>
          <h2 className="sec-title"><span>★</span> Top rated</h2>
          <div className="grid">{top.map((listing) => <ListingCard key={listing.id} l={listing} />)}</div>
        </section>
      )}

      <section className="block">
        <h2>{q || category ? 'Matching places' : 'All places'}</h2>
        <div className="grid">{filtered.map((listing) => <ListingCard key={listing.id} l={listing} />)}</div>
        {!filtered.length && <p className="muted">No listings match. Try another search or category.</p>}
        {(q || category) && (
          <p style={{ textAlign: 'center', marginTop: 26 }}>
            <button className="btn ghost" onClick={() => setParams({})}>Clear filters</button>
          </p>
        )}
      </section>
    </div>
  );
}
