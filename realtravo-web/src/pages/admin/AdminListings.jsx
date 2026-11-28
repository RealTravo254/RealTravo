import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { categoryLabel } from '../../lib/format';

const FILTERS = ['pending', 'approved', 'rejected', 'hidden'];

export default function AdminListings() {
  const { can } = useOutletContext();
  const [status, setStatus] = useState('pending');
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    supabase.from('listings').select('id,title,category,status,country,location_name,admin_note,photos')
      .eq('status', status).is('deleted_at', null).order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => error ? setMsg(error.message) : setRows(data ?? []));
  }, [status]);
  useEffect(load, [load]);

  const review = async (l, next) => {
    let note = null;
    if (next === 'rejected') { note = prompt('What should the host change?'); if (note === null) return; }
    const { error } = await supabase.from('listings').update({ status: next, admin_note: note }).eq('id', l.id);
    error ? setMsg(error.message) : load();
  };

  return (
    <>
      <div className="tabs">{FILTERS.map((s) => <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
      {msg && <p className="error" role="alert">{msg}</p>}
      <div className="list">
        {rows.map((l) => (
          <div className="item" key={l.id}>
            <span><b>{l.title}</b><br /><span className="muted">{categoryLabel(l.category)} · {l.location_name}{l.country ? `, ${l.country}` : ''}</span>
              {l.admin_note && <><br /><span className="muted">Note: {l.admin_note}</span></>}</span>
            {can('listings', true) && (
              <span style={{ display: 'flex', gap: 8 }}>
                {status !== 'approved' && <button className="btn" onClick={() => review(l, 'approved')}>Approve</button>}
                {status !== 'rejected' && <button className="btn ghost" onClick={() => review(l, 'rejected')}>Reject</button>}
              </span>
            )}
          </div>
        ))}
        {!rows.length && <p className="muted">No {status} listings.</p>}
      </div>
    </>
  );
}
