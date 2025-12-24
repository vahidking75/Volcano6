'use client';
import type { LearningMode } from '../engine/learningModes';

export function LearningModeSwitch({ mode, setMode }: { mode: LearningMode; setMode: (m: LearningMode) => void }) {
  return (
    <div className="seg">
      {(['beginner','intermediate','pro'] as const).map((m) => (
        <button key={m} className={mode === m ? 'segBtn active' : 'segBtn'} onClick={() => setMode(m)}>
          {m[0].toUpperCase() + m.slice(1)}
        </button>
      ))}
    </div>
  );
}
