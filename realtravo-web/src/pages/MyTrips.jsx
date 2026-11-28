import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';
import { dateText, money } from '../lib/format';

const TABS = ['pending', 'upcoming', 'past'];

export default function MyTrips() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [tab, setTab] = useState('pending');
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    supabase.from('bookings').select('*, listings(id,title,category)')
      .eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => setRows(data ?? []));
  }, [user.id]);
  useEffect(load, [load]);

  const today = new Date().toISOString().slice(0, 10);
  const view = rows.filter((b) => {
    if (tab === 'pending') return b.status === 'pending' && b.payment_status === 'unpaid';
    const done = ['completed', 'cancelled', 'declined'].includes(b.status) || (b.end_date || b.start_date) < today;
    return tab === 'past' ? done : !done && !(b.status === 'pending' && b.payment_status === 'unpaid');
  });

  // Uses your existing init-payment edge function. Adjust the body if your function expects other fields.
  const pay = async (b) => {
    setMsg('');
    const { data, error } = await supabase.functions.invoke('init-payment', { body: { booking_id: b.id } });
    if (error) return setMsg(error.message);
    const url = data?.authorization_url || data?.url;
    url ? (window.location.href = url) : setMsg('Payment link was not returned.');
  };
  const cancel = async (b) => {
    if (!confirm('Cancel this booking?')) return;
    const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', b.id);
    error ? setMsg(error.message) : load();
  };

  return (
    <div className="wrap block">
      <h1>My trips</h1>
      <div className="tabs">{TABS.map((t) => <button key={t} className={`chip ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      {msg && <p className="error" role="alert">{msg}</p>}
      <div className="list">
        {view.map((b) => (
          <div className="item" key={b.id}>
            <div>
              <Link to={`/booking/${b.id}`}><b>{b.listings?.title ?? 'Booking'}</b></Link><br />
              <span className="muted">{dateText(b.start_date)}{b.end_date && b.end_date !== b.start_date ? ` – ${dateText(b.end_date)}` : ''} · {money(b.total)}</span><br />
              <span className="badge">{b.status}</span> <span className={`badge ${b.payment_status === 'unpaid' ? 'warn' : ''}`}>{b.payment_status}</span>
            </div>
            {tab === 'pending' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => pay(b)}>Pay now</button>
                <button className="btn ghost" onClick={() => cancel(b)}>Cancel</button>
              </div>
            )}
          </div>
        ))}
        {!view.length && <p className="muted">No {tab} bookings.</p>}
      </div>
    </div>
  );
}