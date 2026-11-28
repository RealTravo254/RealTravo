import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function ScanQR() {
  const [token, setToken] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const check = async (e) => {
    e.preventDefault(); setErr(''); setRes(null);
    const { data, error } = await supabase.rpc('scan_qr', { p_token: token.trim() });
    error ? setErr(error.message) : setRes(data);
  };
  return (
    <div className="wrap block" style={{ maxWidth: 560 }}>
      <h1>Check in a guest</h1>
      <p className="muted">Type or paste the code shown on the guest's booking.</p>
      <form onSubmit={check}>
        <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Booking code" aria-label="Booking code" />
        <p><button className="btn" disabled={!token.trim()}>Check in</button></p>
      </form>
      {err && <p className="error" role="alert">{err}</p>}
      {res && <div className="panel" style={{ position: 'static' }}>
        <h3>✓ Checked in</h3>
        <p>{res.guest?.first_name} {res.guest?.last_name} · {res.guest?.country}</p>
        <p className="muted">{res.booking?.guests} guest(s)</p>
      </div>}
    </div>
  );
}