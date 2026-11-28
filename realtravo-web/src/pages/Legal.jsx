import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Legal() {
  const { kind } = useParams();
  const [doc, setDoc] = useState(undefined);
  useEffect(() => {
    supabase.from('legal_documents').select('*').eq('kind', kind).eq('published', true).maybeSingle().then(({ data }) => setDoc(data));
  }, [kind]);
  if (doc === undefined) return <p className="center muted">Loading…</p>;
  if (!doc) return <p className="center muted">This document is not available yet.</p>;
  return (
    <div className="wrap block" style={{ maxWidth: 760 }}>
      <h1>{kind === 'terms' ? 'Terms of service' : 'Privacy policy'}</h1>
      {doc.url && <p><a className="btn ghost" href={doc.url} target="_blank" rel="noreferrer">Open full document</a></p>}
      <p style={{ whiteSpace: 'pre-line' }}>{doc.content}</p>
    </div>
  );
}