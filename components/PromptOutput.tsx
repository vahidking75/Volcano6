'use client';

import { useState } from 'react';
import type { VolcanoModel } from '../engine/modelProfiles';

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { return false; }
}

export function PromptOutput({ model, compiled }: { model: VolcanoModel; compiled: string }) {
  const [copied, setCopied] = useState<'idle'|'ok'|'fail'>('idle');

  const onCopy = async () => {
    const ok = await copyText(compiled);
    setCopied(ok ? 'ok' : 'fail');
    setTimeout(()=>setCopied('idle'), 900);
  };

  return (
    <div className="card">
      <div className="row" style={{ justifyContent:'space-between' }}>
        <div className="pill">Model: <b>{model === 'chatgpt_image_1_5' ? 'Image Gen 1.5' : 'Nano Banana Pro'}</b></div>
        <button className="btn btnSmall" onClick={onCopy}>{copied==='idle' ? 'Copy' : copied==='ok' ? 'Copied ✓' : 'Copy failed'}</button>
      </div>
      <textarea className="textarea" value={compiled} readOnly style={{ marginTop: 10 }} />
    </div>
  );
}
