import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/AuthContext';

export default function Notifications() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  useEffect(() => {
    supabase.from('notifications').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(50).then(({ data }) => setRows(data ?? []));
  }, [user.id]);
  return (
    <div className="wrap block">
      <h1>Notifications</h1>
      {!rows ? <p className="muted">Loading…</p> : (
        <div className="list">
          {rows.map((n) => (
            <div className="item" key={n.id} style={{ display: 'block' }}>
              <b>{n.title}</b>
              <p style={{ margin: '4px 0' }}>{n.body}</p>
              <span className="muted">{new Date(n.created_at).toLocaleString()}</span>
            </div>
          ))}
          {!rows.length && <p className="muted">No notifications yet.</p>}
        </div>
      )}
    </div>
  );
}