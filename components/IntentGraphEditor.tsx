'use client';

import { useMemo, useState } from 'react';
import type { PromptFieldKey } from '../engine/promptSchema';
import { FIELD_LABEL } from '../engine/promptSchema';
import type { IntentGraph, EdgeRel } from '../engine/intentGraph';
import { addEdge, addNode, removeEdge, removeNode } from '../engine/intentGraph';

const FIELD_KEYS: PromptFieldKey[] = ['subject','composition','camera','lighting','materials','style','mood','color','render','constraints','negative'];
const RELS: EdgeRel[] = ['refines','supports','contrasts','requires'];

export function IntentGraphEditor({
  graph,
  setGraph,
}:{
  graph: IntentGraph;
  setGraph: (g: IntentGraph)=>void;
}) {
  const [field, setField] = useState<PromptFieldKey>('style');
  const [text, setText] = useState('');
  const [weight, setWeight] = useState(0.85);

  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');
  const [rel, setRel] = useState<EdgeRel>('supports');

  const nodes = graph.nodes;
  const nodeOptions = useMemo(() => nodes.map((n) => ({ id: n.id, label: `${FIELD_LABEL[n.field]} • ${n.text}` })), [nodes]);

  const add = () => {
    const t = (text ?? '').trim();
    if (!t) return;
    setGraph(addNode(graph, { field, text: t, weight: Math.max(0, Math.min(1, weight)) }));
    setText('');
  };

  const addRel = () => {
    if (!from || !to || from === to) return;
    setGraph(addEdge(graph, { from, to, rel }));
  };

  return (
    <div className="graphWrap">
      <div className="card">
        <h3>Intent Graph Nodes</h3>
        <div className="small">Build your prompt as nodes + relationships. Tip: add a <b>Subject</b> node first.</div>

        <hr className="sep" />

        <div className="nodeRow">
          <div style={{ minWidth: 190 }}>
            <div className="label">Node type</div>
            <select className="select" value={field} onChange={(e) => setField(e.target.value as PromptFieldKey)}>
              {FIELD_KEYS.map((k) => (
                <option key={k} value={k}>{FIELD_LABEL[k]}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="label">Text</div>
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g., cinematic lighting, wet stone, 35mm lens..." onKeyDown={(e)=>{ if(e.key==='Enter') add(); }} />
          </div>

          <div style={{ minWidth: 140 }}>
            <div className="label">Strength</div>
            <input className="input" type="number" min="0" max="1" step="0.05" value={weight} onChange={(e)=>setWeight(Number(e.target.value))} />
          </div>

          <button className="btn btnPrimary" onClick={add}>Add node</button>
        </div>

        <hr className="sep" />

        {nodes.length === 0 ? (
          <div className="small">No nodes yet. Add a subject, then some style/lighting/camera nodes.</div>
        ) : (
          <div className="chips">
            {nodes.map((n) => (
              <div key={n.id} className="nodePill">
                <div className="row" style={{ justifyContent:'space-between' }}>
                  <b>{FIELD_LABEL[n.field]}</b>
                  <span className="small">{Math.round(n.weight * 100)}%</span>
                </div>
                <div style={{ marginTop: 6 }}>{n.text}</div>
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="btn btnSmall" onClick={() => setGraph(removeNode(graph, n.id))}>Delete</button>
                  <button className="btn btnSmall btnGhost" onClick={() => { setFrom(n.id); if(!to) setTo(n.id); }}>Use as From</button>
                  <button className="btn btnSmall btnGhost" onClick={() => { setTo(n.id); if(!from) setFrom(n.id); }}>Use as To</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Relationships (Edges)</h3>
        <div className="small">Edges help Volcano reason about intent. Start simple: <span className="kbd">Style supports Mood</span>.</div>

        <hr className="sep" />

        <div className="edgeLine">
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="label">From</div>
            <select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>
              <option value="">—</option>
              {nodeOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>

          <div style={{ minWidth: 150 }}>
            <div className="label">Relation</div>
            <select className="select" value={rel} onChange={(e) => setRel(e.target.value as EdgeRel)}>
              {RELS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="label">To</div>
            <select className="select" value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">—</option>
              {nodeOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>

          <button className="btn btnPrimary" onClick={addRel}>Add edge</button>
        </div>

        <hr className="sep" />

        {graph.edges.length === 0 ? (
          <div className="small">No edges yet.</div>
        ) : (
          <div className="chips">
            {graph.edges.map((e) => (
              <div key={e.id} className="pill" style={{ display:'flex', alignItems:'center', gap:8 }}>
                <span className="edgeTag">{e.rel}</span>
                <button className="btn btnSmall" onClick={() => setGraph(removeEdge(graph, e.id))}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
