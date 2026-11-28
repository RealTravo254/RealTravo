import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Auth() {
  const [mode, setMode] = useState('in');
  const [f, setF] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const res = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      : await supabase.auth.signUp({ email: f.email, password: f.password,
          options: { data: { first_name: f.first_name, last_name: f.last_name } } });
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    if (mode === 'up' && !res.data.session) return setMsg('Check your email to confirm your account, then sign in.');
    nav(loc.state?.from || '/', { replace: true });
  };

  return (
    <form className="authbox" onSubmit={submit}>
      <h2>{mode === 'in' ? 'Sign in' : 'Create your account'}</h2>
      {mode === 'up' && (<>
        <label htmlFor="fn">First name</label><input id="fn" required value={f.first_name} onChange={set('first_name')} />
        <label htmlFor="ln">Last name</label><input id="ln" required value={f.last_name} onChange={set('last_name')} />
      </>)}
      <label htmlFor="em">Email</label><input id="em" type="email" required value={f.email} onChange={set('email')} />
      <label htmlFor="pw">Password</label><input id="pw" type="password" minLength={6} required value={f.password} onChange={set('password')} />
      {msg && <p className="error" role="alert">{msg}</p>}
      <p><button className="btn" disabled={busy} style={{ width: '100%' }}>{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</button></p>
      <p className="muted">
        {mode === 'in' ? 'New to RealTravo? ' : 'Already have an account? '}
        <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === 'in' ? 'up' : 'in'); setMsg(''); }} style={{ color: 'var(--green)', fontWeight: 700 }}>
          {mode === 'in' ? 'Create an account' : 'Sign in'}
        </a>
      </p>
    </form>
  );
}
