import { useEffect, useState, useCallback } from 'react';
import { Navigate, useOutletContext } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { PERMISSION_KEYS } from '../../lib/admin';

export default function AdminUsers() {
  const { access } = useOutletContext();
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState('');
  const [perms, setPerms] = useState({});
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    supabase.rpc('admin_list_users').then(({ data, error }) => error ? setMsg(error.message) : setUsers(data ?? []));
  }, []);
  useEffect(load, [load]);
  if (!access.is_super_admin) return <Navigate to="/admin" replace />;

  const toggle = (key, field) => setPerms((p) => {
    const cur = p[key] || { can_view: false, can_manage: false };
    const next = { ...cur, [field]: !cur[field] };
    if (field === 'can_manage' && next.can_manage) next.can_view = true;
    if (field === 'can_view' && !next.can_view) next.can_manage = false;
    return { ...p, [key]: next };
  });
  const save = async () => {
    const list = PERMISSION_KEYS.map((k) => ({ page_key: k, ...(perms[k] || {}) })).filter((x) => x.can_view || x.can_manage);
    const { error } = await supabase.rpc('admin_set_user_access', { p_email: email, p_permissions: list });
    if (error) return setMsg(error.message);
    setMsg(''); setEmail(''); setPerms({}); load();
  };
  const edit = (u) => { setEmail(u.email); setPerms(u.permissions || {}); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const remove = async (u) => {
    if (!confirm(`Remove admin access for ${u.email}?`)) return;
    const { error } = await supabase.rpc('admin_remove_user_access', { p_email: u.email });
    error ? setMsg(error.message) : load();
  };

  return (
    <>
      <div className="panel" style={{ position: 'static' }}>
        <h3>Add or edit an admin</h3>
        <p className="muted">The person must already have a RealTravo account.</p>
        <label htmlFor="ae">Account email</label><input id="ae" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div style={{ margin: '12px 0' }}>
          {PERMISSION_KEYS.map((k) => (
            <div className="opt" key={k}><b>{k.replace('_', ' ')}</b>
              <span style={{ display: 'flex', gap: 16 }}>
                <label style={{ margin: 0 }}><input type="checkbox" style={{ width: 'auto' }} checked={!!perms[k]?.can_view} onChange={() => toggle(k, 'can_view')} /> View</label>
                <label style={{ margin: 0 }}><input type="checkbox" style={{ width: 'auto' }} checked={!!perms[k]?.can_manage} onChange={() => toggle(k, 'can_manage')} /> Manage</label>
              </span></div>
          ))}
        </div>
        {msg && <p className="error" role="alert">{msg}</p>}
        <button className="btn" onClick={save} disabled={!email}>Save access</button>
      </div>
      <h2 style={{ marginTop: 30 }}>Admins</h2>
      <div className="list">
        {users.map((u) => (
          <div className="item" key={u.user_id}>
            <span><b>{u.first_name} {u.last_name}</b> {u.is_super_admin && <span className="badge">Super admin</span>}<br /><span className="muted">{u.email}</span></span>
            {!u.is_super_admin && <span style={{ display: 'flex', gap: 8 }}><button className="btn ghost" onClick={() => edit(u)}>Edit</button><button className="btn ghost" onClick={() => remove(u)}>Remove</button></span>}
          </div>
        ))}
      </div>
    </>
  );
}
