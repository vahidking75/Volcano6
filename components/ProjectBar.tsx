'use client';

import { useEffect, useMemo, useState } from 'react';
import type { VolcanoModel } from '../engine/modelProfiles';
import type { LearningMode } from '../engine/learningModes';
import type { IntentGraph } from '../engine/intentGraph';

type SavedProject = {
  id: string;
  name: string;
  updatedAt: number;
  model: VolcanoModel;
  learningMode: LearningMode;
  graph: IntentGraph;
};

const LS_KEY = 'volcano_prompt_alchemy_projects_v6';

function loadAll(): SavedProject[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveAll(items: SavedProject[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function ProjectBar({
  model,
  learningMode,
  graph,
  setGraph,
}:{
  model: VolcanoModel;
  learningMode: LearningMode;
  graph: IntentGraph;
  setGraph: (g: IntentGraph)=>void;
}) {
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [name, setName] = useState('My Alchemy');

  useEffect(() => { setProjects(loadAll()); }, []);

  const sorted = useMemo(() => [...projects].sort((a,b)=>b.updatedAt-a.updatedAt), [projects]);

  const save = () => {
    const id = globalThis.crypto?.randomUUID?.() ?? String(Date.now());
    const p: SavedProject = {
      id,
      name: name.trim() || 'Untitled',
      updatedAt: Date.now(),
      model,
      learningMode,
      graph,
    };
    const next = [p, ...projects];
    setProjects(next);
    saveAll(next);
  };

  const del = (id: string) => {
    const next = projects.filter((p)=>p.id!==id);
    setProjects(next);
    saveAll(next);
  };

  return (
    <div className="card">
      <h3>Projects</h3>
      <div className="row" style={{ alignItems:'flex-end', justifyContent:'space-between' }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="label">Project name</div>
          <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />
        </div>
        <div className="row">
          <button className="btn btnSmall" onClick={() => setGraph({ nodes: [], edges: [] })}>New</button>
          <button className="btn btnSmall btnPrimary" onClick={save}>Save</button>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        <div className="label">Saved</div>
        {sorted.length === 0 ? (
          <div className="small">No saved projects yet.</div>
        ) : (
          <div className="chips">
            {sorted.slice(0, 10).map((p)=>(
              <div key={p.id} className="pill" style={{ display:'flex', gap:8, alignItems:'center' }}>
                <button className="btn btnSmall" onClick={()=>setGraph(p.graph)} title="Load">{p.name}</button>
                <button className="btn btnSmall" onClick={()=>del(p.id)} title="Delete">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
