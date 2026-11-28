import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

export default function Profile() {
  const { user, profile, reload, signOut } = useAuth();
  const [f, setF] = useState(() => ({
    first_name: profile?.first_name || '', last_name: profile?.last_name || '', phone: profile?.phone || '',
    country: profile?.country || '', gender: profile?.gender || '', preferred_currency: profile?.preferred_currency || 'USD',
  }));
  const [pw, setPw] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const done = (error, ok) => setMsg(error ? error.message : ok);

  const save = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('profiles').update(f).eq('id', user.id);
    if (!error) reload();
    done(error, 'Profile saved.');
  };
  const changePw = async () => { const { error } = await supabase.auth.updateUser({ password: pw }); if (!error) setPw(''); done(error, 'Password changed.'); };
  const changeEmail = async () => { const { error } = await supabase.auth.updateUser({ email }); if (!error) setEmail(''); done(error, 'Check both inboxes to confirm the new email.'); };

  return (
    <div className="wrap block" style={{ maxWidth: 720 }}>
      <h1>Profile</h1>
      <p className="muted">{user.email}</p>
      <div className="tabs">
        <Link className="chip" to="/wallet">Wallet</Link>
        <Link className="chip" to="/trips">My bookings</Link>
        {profile?.role !== 'provider' && profile?.role !== 'admin' && <Link className="chip" to="/host">Become a host</Link>}
        <Link className="chip" to="/legal/terms">Terms</Link>
        <Link className="chip" to="/legal/privacy">Privacy</Link>
      </div>
      <form className="panel" style={{ position: 'static' }} onSubmit={save}>
        <h3>Edit profile</h3>
        <label htmlFor="a">First name</label><input id="a" value={f.first_name} onChange={set('first_name')} />
        <label htmlFor="b">Last name</label><input id="b" value={f.last_name} onChange={set('last_name')} />
        <label htmlFor="c">Phone</label><input id="c" type="tel" value={f.phone} onChange={set('phone')} />
        <label htmlFor="d">Country</label><input id="d" value={f.country} onChange={set('country')} />
        <label htmlFor="g">Gender</label>
        <select id="g" value={f.gender} onChange={set('gender')}><option value="">—</option><option>Female</option><option>Male</option><option>Other</option></select>
        <label htmlFor="cu">Display currency</label>
        <select id="cu" value={f.preferred_currency} onChange={set('preferred_currency')}><option>USD</option><option>KES</option></select>
        <p><button className="btn">Save</button></p>
      </form>
      <div className="panel" style={{ position: 'static', marginTop: 16 }}>
        <h3>Security</h3>
        <label htmlFor="pw">New password</label><input id="pw" type="password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} />
        <p><button className="btn ghost" disabled={pw.length < 6} onClick={changePw}>Change password</button></p>
        <label htmlFor="em">New email</label><input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <p><button className="btn ghost" disabled={!email} onClick={changeEmail}>Change email</button></p>
      </div>
      {msg && <p role="status">{msg}</p>}
      <p><button className="btn ghost" onClick={signOut}>Sign out</button></p>
    </div>
  );
}