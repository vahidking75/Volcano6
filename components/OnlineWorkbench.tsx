'use client';

import { useMemo, useState } from 'react';
import type { PromptFieldKey } from '../engine/promptSchema';

export function OnlineWorkbench({
  seed,
  onAdd,
}:{
  seed: string;
  onAdd: (token: string, hint?: PromptFieldKey)=>void;
}) {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [words, setWords] = useState<string[]>([]);
  const [edges, setEdges] = useState<Array<{ rel: string; start: string; end: string; weight: number }>>([]);

  const query = useMemo(() => (q.trim() || seed.trim()).slice(0, 80), [q, seed]);

  const run = async () => {
    const term = query.trim();
    if (!term) return;
    setLoading(true);
    try {
      const [dm, cn] = await Promise.all([
        fetch(`/api/datamuse?q=${encodeURIComponent(term)}`).then((r) => r.json()),
        fetch(`/api/conceptnet?q=${encodeURIComponent(term)}`).then((r) => r.json()),
      ]);
      setWords(Array.isArray(dm?.words) ? dm.words : []);
      setEdges(Array.isArray(cn?.edges) ? cn.edges : []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Online Vocabulary</h3>
      <div className="small">Free APIs to expand words (Datamuse + ConceptNet). Click to add nodes (auto-routed).</div>

      <hr className="sep" />

      <div className="row" style={{ alignItems:'flex-end' }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="label">Search</div>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Defaults to subject" onKeyDown={(e)=>{ if(e.key==='Enter') run(); }} />
        </div>
        <button className={loading ? 'btn btnSmall' : 'btn btnSmall btnPrimary'} onClick={run} disabled={loading}>
          {loading ? 'Loading…' : 'Search'}
        </button>
      </div>

      {words.length ? (
        <>
          <hr className="sep" />
          <div className="label">Datamuse</div>
          <div className="chips">
            {words.slice(0, 24).map((w) => (
              <button key={w} className="chip" onClick={() => onAdd(w)} title="Add (auto-route)">+ {w}</button>
            ))}
          </div>
        </>
      ) : null}

      {edges.length ? (
        <>
          <hr className="sep" />
          <div className="label">ConceptNet</div>
          <div className="chips">
            {edges.slice(0, 20).map((e, i) => {
              const phrase = `${e.rel}: ${e.end || e.start}`.trim();
              return (
                <button key={i} className="chip" onClick={() => onAdd(phrase)} title="Add (auto-route)">+ {phrase}</button>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
