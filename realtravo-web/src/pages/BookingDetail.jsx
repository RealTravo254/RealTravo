import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '../lib/supabase';
import { dateText, money, categoryLabel } from '../lib/format';

export default function BookingDetail() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [items, setItems] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('bookings').select('*, listings(id,title,category,location_name,meeting_point)').eq('id', id).maybeSingle();
      if (error || !data) return setErr(error?.message || 'Booking not found.');
      setB(data);
      const { data: its } = await supabase.from('booking_items').select('*').eq('booking_id', id);
      const ids = (its ?? []).map((i) => i.price_id).filter(Boolean);
      const { data: prices } = ids.length ? await supabase.from('listing_prices').select('*').in('id', ids) : { data: [] };
      setItems((its ?? []).map((i) => ({ ...i, price: (prices ?? []).find((p) => p.id === i.price_id) })));
    })();
  }, [id]);

  if (err) return <p className="center error">{err}</p>;
  if (!b) return <p className="center muted">Loading…</p>;
  const showQR = b.payment_status === 'paid' && ['accepted', 'completed'].includes(b.status) && b.qr_token;
  return (
    <div className="wrap block" style={{ maxWidth: 760 }}>
      <h1>Booking details</h1>
      <div className="panel" style={{ position: 'static' }}>
        <h3><Link to={`/listing/${b.listings?.id}`}>{b.listings?.title}</Link></h3>
        <p className="muted">{categoryLabel(b.listings?.category)} · {b.listings?.location_name}</p>
        <p><span className="badge">{b.status}</span> <span className={`badge ${b.payment_status === 'unpaid' ? 'warn' : ''}`}>{b.payment_status}</span></p>
        <div className="opt"><span>Dates</span><b>{dateText(b.start_date)}{b.end_date && b.end_date !== b.start_date ? ` – ${dateText(b.end_date)}` : ''}</b></div>
        {b.start_time && <div className="opt"><span>Start time</span><b>{String(b.start_time).slice(0, 5)}</b></div>}
        <div className="opt"><span>Guests</span><b>{b.guests}</b></div>
        {b.listings?.meeting_point && <div className="opt"><span>Meeting point</span><b>{b.listings.meeting_point}</b></div>}
        {items.map((i) => <div className="opt" key={i.id}><span>{i.price?.name || i.price?.label || i.price?.kind} × {i.quantity}</span><b>{money(Number(i.price?.price || 0) * i.quantity)}</b></div>)}
        <div className="total"><span>Total</span><span>{money(b.total)}</span></div>
        {b.decline_reason && <p className="error">Declined: {b.decline_reason}</p>}
      </div>
      {showQR && (
        <div className="panel" style={{ position: 'static', marginTop: 16, textAlign: 'center' }}>
          <h3>Check-in code</h3>
          <QRCodeSVG value={b.qr_token} size={200} />
          <p className="muted">Show this to your host when you arrive.{b.checked_in_at ? ' Checked in.' : ''}</p>
        </div>
      )}
    </div>
  );
}