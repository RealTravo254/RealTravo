import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { dateText, money } from '../../lib/format';

export default function AdminPayouts() {
  const { can } = useOutletContext();
  const manage = can('host_balances', true);
  const [tab, setTab] = useState('queue');
  const [f, setF] = useState({ search: '', from: '', to: '' });
  const [queue, setQueue] = useState([]);
  const [balances, setBalances] = useState([]);
  const [batches, setBatches] = useState([]);
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const args = () => ({ p_search: f.search || null, p_from: f.from || null, p_to: f.to || null });
  const fail = (error) => error && setMsg(error.message);

  const load = useCallback(async () => {
    setMsg('');
    if (tab === 'queue') { const r = await supabase.rpc('admin_payout_queue', { ...args(), p_limit: 50, p_offset: 0 }); fail(r.error); setQueue(r.data ?? []); }
    if (tab === 'balances') { const r = await supabase.rpc('admin_host_balances_page', { p_search: f.search || null, p_limit: 50, p_offset: 0 }); fail(r.error); setBalances(r.data ?? []); }
    if (tab === 'batches') { const r = await supabase.rpc('admin_list_payout_batches', { p_limit: 50, p_offset: 0 }); fail(r.error); setBatches(r.data ?? []); }
  }, [tab, f.search, f.from, f.to]);
  useEffect(() => { load(); }, [load]);

  const createBatch = async () => {
    const { data, error } = await supabase.rpc('admin_create_payout_batch', { p_country: null, p_category: null, ...args() });
    if (error) return setMsg(error.message);
    setOpen(data); setTab('batches');
  };
  const view = async (id) => { const { data, error } = await supabase.rpc('admin_get_payout_batch', { p_batch: id }); error ? setMsg(error.message) : setOpen(data); };
  const markPaid = async (id) => {
    if (!confirm('Mark this batch as paid? Only do this after sending the money.')) return;
    const { error } = await supabase.rpc('admin_mark_payout_batch_paid', { p_batch: id });
    if (error) return setMsg(error.message);
    setOpen(null); load();
  };
  const setDelay = async () => {
    const h = Number(prompt('Hours to wait after a trip completes (24 to 48)'));
    if (!h) return;
    const { error } = await supabase.rpc('admin_set_host_payout_delay', { p_hours: h });
    error ? setMsg(error.message) : setMsg(`Payout wait is now ${h} hours.`);
  };

  return (
    <>
      <div className="tabs">{[['queue', 'Queue'], ['balances', 'Host balances'], ['batches', 'Batches']].map(([k, l]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => { setTab(k); setOpen(null); }}>{l}</button>)}</div>
      {tab !== 'batches' && (
        <div className="row" style={{ gap: 10, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
          <input placeholder="Search host, email or ID" value={f.search} onChange={set('search')} style={{ maxWidth: 260 }} aria-label="Search" />
          {tab === 'queue' && <><input type="date" value={f.from} onChange={set('from')} style={{ maxWidth: 160 }} aria-label="From" /><input type="date" value={f.to} onChange={set('to')} style={{ maxWidth: 160 }} aria-label="To" /></>}
          {tab === 'queue' && manage && <button className="btn" onClick={createBatch}>Create batch from eligible</button>}
          {manage && <button className="btn ghost" onClick={setDelay}>Set payout wait</button>}
        </div>
      )}
      {msg && <p className="error" role="alert">{msg}</p>}

      {tab === 'queue' && <div className="list" style={{ marginTop: 14 }}>{queue.map((q) => (
        <div className="item" key={q.booking_id}>
          <span><b>{q.host_name}</b> <span className="muted">{q.listing_title}</span><br /><span className="muted">{dateText(q.scheduled_date)} · {q.country}</span></span>
          <span>{money(q.net_amount)} <span className={`badge ${q.payout_state === 'eligible' ? '' : 'warn'}`}>{q.payout_state}</span></span>
        </div>))}{!queue.length && <p className="muted">Nothing in the queue.</p>}</div>}

      {tab === 'balances' && <div className="list" style={{ marginTop: 14 }}>{balances.map((h) => (
        <div className="item" key={h.host_id}>
          <span><b>{h.name}</b><br /><span className="muted">{h.business_name} · {h.country} · {h.category}</span></span>
          <span style={{ textAlign: 'right' }}><b>{money(h.balance)}</b><br /><span className="muted">Net {money(h.net)} · Paid {money(h.paid_out)}</span></span>
        </div>))}{!balances.length && <p className="muted">No hosts found.</p>}</div>}

      {tab === 'batches' && !open && <div className="list">{batches.map((b) => (
        <div className="item" key={b.id}>
          <span><b>{money(b.total_amount)}</b> <span className="badge">{b.status}</span><br /><span className="muted">{b.booking_count} bookings · {dateText(b.created_at)}</span></span>
          <button className="btn ghost" onClick={() => view(b.id)}>Open</button>
        </div>))}{!batches.length && <p className="muted">No batches yet.</p>}</div>}

      {open && (
        <div className="panel" style={{ position: 'static', marginTop: 14 }}>
          <h3>Batch {money(open.batch.total_amount)} <span className="badge">{open.batch.status}</span></h3>
          {open.items.map((i) => <div className="opt" key={i.booking_id}><span>{i.host_name} · {i.listing_title}<br /><span className="muted">{dateText(i.scheduled_date)}</span></span><b>{money(i.net_amount)}</b></div>)}
          <p style={{ display: 'flex', gap: 8 }}>
            {manage && open.batch.status === 'pending' && <button className="btn" onClick={() => markPaid(open.batch.id)}>Mark as paid</button>}
            <button className="btn ghost" onClick={() => setOpen(null)}>Close</button>
          </p>
        </div>
      )}
    </>
  );
}
