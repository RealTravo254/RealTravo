import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { dateText, money, categoryLabel } from '../lib/format';

export default function Host() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data: ls } = await supabase.from('listings').select('id,title,category,status,photos')
      .eq('owner_id', user.id).is('deleted_at', null).order('created_at', { ascending: false });
    setListings(ls ?? []);
    const ids = (ls ?? []).map((x) => x.id);
    if (!ids.length) return setBookings([]);
    const { data: bs } = await supabase.from('bookings').select('*, listings(title)')
      .in('listing_id', ids).eq('payment_status', 'paid').order('created_at', { ascending: false }).limit(50);
    setBookings(bs ?? []);
  }, [user.id]);
  useEffect(() => { load(); }, [load]);

  const respond = async (id, accept) => {
    const reason = accept ? null : prompt('Reason for declining (shown to the guest)');
    if (!accept && reason === null) return;
    const { error } = await supabase.rpc('respond_booking', { p_booking: id, p_accept: accept, p_reason: reason });
    error ? setMsg(error.message) : load();
  };
  const toggle = async (l) => {
    const { error } = await supabase.rpc('set_listing_visibility', { p_listing: l.id, p_visible: l.status !== 'approved' });
    error ? setMsg(error.message) : load();
  };

  return (
    <div className="wrap block">
      <h1>Host dashboard</h1>
      <p><Link className="btn ghost" to="/host/scan">Check in a guest</Link></p>
      {msg && <p className="error" role="alert">{msg}</p>}
      <h2>Booking requests</h2>
      <div className="list">
        {bookings.map((b) => (
          <div className="item" key={b.id}>
            <span><b>{b.listings?.title}</b><br /><span className="muted">{dateText(b.start_date)} · {b.guests} guest(s) · {money(b.total)}</span><br />
              {b.contact_phone && <span className="muted">{b.contact_phone}</span>}</span>
            {b.status === 'pending'
              ? <span style={{ display: 'flex', gap: 8 }}><button className="btn" onClick={() => respond(b.id, true)}>Accept</button><button className="btn ghost" onClick={() => respond(b.id, false)}>Decline</button></span>
              : <span className="badge">{b.status}</span>}
          </div>
        ))}
        {!bookings.length && <p className="muted">No paid bookings yet.</p>}
      </div>
      <h2 style={{ marginTop: 36 }}>Your listings</h2>
      <div className="list">
        {listings.map((l) => (
          <div className="item" key={l.id}>
            <span><b>{l.title}</b><br /><span className="muted">{categoryLabel(l.category)}</span> <span className="badge">{l.status}</span></span>
            {['approved', 'hidden'].includes(l.status) && <button className="btn ghost" onClick={() => toggle(l)}>{l.status === 'approved' ? 'Hide' : 'Show'}</button>}
          </div>
        ))}
        {!listings.length && <p className="muted">No listings yet. Create listings in the mobile app for now.</p>}
      </div>
    </div>
  );
}