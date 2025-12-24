'use client';

import type { BrainAction } from '../engine/assistantBrain';

export function AssistantPanel({
  score,
  reasons,
  nextActions,
  onApply,
  onAutoImprove,
}:{
  score: number;
  reasons: string[];
  nextActions: BrainAction[];
  onApply: (a: BrainAction)=>void;
  onAutoImprove: ()=>void;
}) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent:'space-between' }}>
        <div>
          <div className="label">Alchemy Score</div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>{score}/100</div>
        </div>
        <button className="btn btnPrimary btnSmall" onClick={onAutoImprove}>Auto Improve</button>
      </div>

      <div className="scorebar" style={{ marginTop: 8 }}>
        <div className="scorefill" style={{ width: `${Math.max(0, Math.min(100, score))}%` }} />
      </div>

      {reasons.length ? (
        <>
          <hr className="sep" />
          <div className="label">What to improve</div>
          <ul className="small" style={{ marginTop: 0 }}>
            {reasons.slice(0, 6).map((r) => <li key={r}>{r}</li>)}
          </ul>
        </>
      ) : null}

      {nextActions.length ? (
        <>
          <hr className="sep" />
          <div className="label">One-click upgrades</div>
          <div className="chips">
            {nextActions.slice(0, 12).map((a, idx) => (
              <button key={idx} className="chip" onClick={() => onApply(a)} title={a.why}>+ {a.token}</button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
