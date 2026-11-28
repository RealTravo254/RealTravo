import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { dateText, money } from '../lib/format';

export default function Wallet() {
  const [w, setW] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    supabase.rpc('wallet_finance_overview').then(({ data, error }) => error ? setErr(error.message) : setW(data));
  }, []);
  if (err) return <p className="center error">{err}</p>;
  if (!w) return <p className="center muted">Loading…</p>;
  const host = w.role === 'host';
  const stats = host
    ? [['Balance', w.balance], ['Net earnings', w.net], ['Paid out', w.paid_out], ['Awaiting release', w.pending_trip_net]]
    : [['Balance', w.balance], ['Spent', w.spent], ['Awaiting payment', w.pending_payment], ['Refunded', w.refunded]];
  return (
    <div className="wrap block">
      <h1>Wallet</h1>
      <div className="stats">{stats.map(([k, v]) => <div className="stat" key={k}><span className="muted">{k}</span><b>{money(v)}</b></div>)}</div>
      <h2>Recent bookings</h2>
      <div className="list">
        {(w.recent_bookings ?? []).map((b) => (
          <div className="item" key={b.id}>
            <span><b>{b.title}</b><br /><span className="muted">{dateText(b.created_at)}</span></span>
            <span>{money(b.total)} <span className="badge">{b.payment_status}</span></span>
          </div>
        ))}
        {!(w.recent_bookings ?? []).length && <p className="muted">No activity yet.</p>}
      </div>
    </div>
  );
}
