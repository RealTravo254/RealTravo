import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export default function AdminProviders() {
  const { can } = useOutletContext();
  const [status, setStatus] = useState('pending');
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    supabase.from('providers').select('*').eq('verification', status).order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => error ? setMsg(error.message) : setRows(data ?? []));
  }, [status]);
  useEffect(load, [load]);

  const review = async (p, next) => {
    let note = null;
    if (next === 'rejected') { note = prompt('What should the host fix?'); if (note === null) return; }
    const { error } = await supabase.from('providers').update({ verification: next, admin_note: note }).eq('id', p.id);
    error ? setMsg(error.message) : load();
  };
  const openDoc = async (p) => {
    const { data, error } = await supabase.storage.from('provider-docs').createSignedUrl(p.registration_document_url, 300);
    error ? setMsg(error.message) : window.open(data.signedUrl, '_blank');
  };

  return (
    <>
      <div className="tabs">{['pending', 'approved', 'rejected'].map((s) => <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
      {msg && <p className="error" role="alert">{msg}</p>}
      <div className="list">
        {rows.map((p) => (
          <div className="item" key={p.id}>
            <span><b>{p.business_name}</b> <span className="badge">{p.category}</span><br />
              <span className="muted">{p.country} · TRA {p.tra_number || '—'} · Reg {p.registration_number || '—'}</span></span>
            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {p.registration_document_url && <button className="btn ghost" onClick={() => openDoc(p)}>View document</button>}
              {can('providers', true) && status !== 'approved' && <button className="btn" onClick={() => review(p, 'approved')}>Approve</button>}
              {can('providers', true) && status !== 'rejected' && <button className="btn ghost" onClick={() => review(p, 'rejected')}>Reject</button>}
            </span>
          </div>
        ))}
        {!rows.length && <p className="muted">No {status} registrations.</p>}
      </div>
    </>
  );
}
