'use client';

import { useMemo, useState } from 'react';

import { LearningModeSwitch } from '../../components/LearningModeSwitch';
import { ModeSwitch } from '../../components/ModeSwitch';
import { ProjectBar } from '../../components/ProjectBar';
import { IntentGraphEditor } from '../../components/IntentGraphEditor';
import { OnlineWorkbench } from '../../components/OnlineWorkbench';
import { PromptOutput } from '../../components/PromptOutput';
import { AssistantPanel } from '../../components/AssistantPanel';
import { GlossaryPanel } from '../../components/GlossaryPanel';
import { StyleDNABlender } from '../../components/StyleDNABlender';
import { ColorIntelligence } from '../../components/ColorIntelligence';
import { ImageReferenceInput } from '../../components/ImageReferenceInput';
import { ExplainPrompt } from '../../components/ExplainPrompt';

import type { VolcanoModel } from '../../engine/modelProfiles';
import type { LearningMode } from '../../engine/learningModes';
import { LEARNING_MODE } from '../../engine/learningModes';
import { compileFromFields } from '../../engine/promptCompiler';
import { lintFromFields } from '../../engine/qualityLinter';
import { analyzePrompt } from '../../engine/assistantBrain';

import type { PromptFieldKey } from '../../engine/promptSchema';
import { graphToFields, addTokenToGraph, autoWire, newGraph, type IntentGraph } from '../../engine/intentGraph';

type Tab = 'graph'|'online'|'glossary'|'styleDNA'|'color'|'image'|'explain';

export default function AlchemyPage(): JSX.Element {
  const [model, setModel] = useState<VolcanoModel>('chatgpt_image_1_5');
  const [learningMode, setLearningMode] = useState<LearningMode>('beginner');
  const [tab, setTab] = useState<Tab>('graph');
  const [graph, setGraph] = useState<IntentGraph>(() => newGraph());

  const ui = LEARNING_MODE[learningMode];

  const fields = useMemo(() => graphToFields(graph), [graph]);
  const compiled = useMemo(() => compileFromFields(model, fields), [model, fields]);
  const lint = useMemo(() => lintFromFields(model, fields, ui.lintStrictness), [model, fields, ui.lintStrictness]);
  const brain = useMemo(() => analyzePrompt(model, fields, lint), [model, fields, lint]);

  const addAuto = (token: string, hint?: PromptFieldKey) => {
    const forced = learningMode === 'beginner' ? undefined : hint;
    setGraph((g) => addTokenToGraph(g, token, forced));
  };

  const applyAction = (a: { field: PromptFieldKey; token: string; why: string }) => {
    setGraph((g) => addTokenToGraph(g, a.token, a.field));
  };

  const autoImprove = () => {
    brain.nextActions.slice(0, ui.maxSuggestions).forEach(applyAction);
    setGraph((g) => autoWire(g));
    if (learningMode !== 'pro') {
      // beginner/intermediate safety defaults
      if (!fields.constraints.length) addAuto('no text, no watermark', 'constraints');
    }
  };

  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">
          <div className="badge">VA</div>
          <div>
            <div className="title">Prompt Alchemy</div>
            <div className="subtitle">Intent Graph Nodes → model-perfect prompts</div>
          </div>
        </div>
        <div className="row">
          <LearningModeSwitch mode={learningMode} setMode={setLearningMode} />
          <ModeSwitch model={model} setModel={setModel} />
        </div>
      </header>

      <div className="tabs">
        {([
          ['graph','Graph'],
          ['online','Online'],
          ['glossary','Glossary'],
          ['styleDNA','Style DNA'],
          ['color','Color'],
          ['image','Image'],
          ['explain','Explain'],
        ] as const).map(([k, label]) => (
          <button key={k} className={tab === k ? 'tab active' : 'tab'} onClick={() => setTab(k as Tab)}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid">
        <section>
          <ProjectBar model={model} learningMode={learningMode} graph={graph} setGraph={setGraph} />

          {tab === 'graph' && (
            <IntentGraphEditor graph={graph} setGraph={setGraph} />
          )}

          {tab === 'online' && (
            <OnlineWorkbench seed={fields.subject} onAdd={addAuto} />
          )}

          {tab === 'glossary' && (
            <GlossaryPanel onAddToken={(t) => addAuto(t)} />
          )}

          {tab === 'styleDNA' && (
            <StyleDNABlender onApply={(pack) => {
              pack.core.forEach((t) => addAuto(t, 'style'));
              pack.motifs.forEach((t) => addAuto(t, 'composition'));
              pack.lighting.forEach((t) => addAuto(t, 'lighting'));
              pack.camera.forEach((t) => addAuto(t, 'camera'));
              pack.materials.forEach((t) => addAuto(t, 'materials'));
              pack.colorBias.forEach((t) => addAuto(t, 'color'));
              pack.bridge.forEach((t) => addAuto(t));
              setGraph((g) => autoWire(g));
            }} />
          )}

          {tab === 'color' && (
            <ColorIntelligence onAddColorWords={(words) => words.forEach((w) => addAuto(w, 'color'))} />
          )}

          {tab === 'image' && (
            <ImageReferenceInput onExtract={(info) => { info.suggestions.forEach((t) => addAuto(t)); }} />
          )}

          {tab === 'explain' && (
            <ExplainPrompt model={model} subject={fields.subject} descriptors={[
              ...fields.style, ...fields.camera, ...fields.lighting, ...fields.composition, ...fields.materials,
              ...fields.mood, ...fields.color, ...fields.render, ...fields.constraints
            ]} negative={fields.negative} />
          )}
        </section>

        <aside style={{ display:'grid', gap:14 }}>
          <PromptOutput model={model} compiled={compiled} />
          <AssistantPanel score={brain.score} reasons={brain.reasons} nextActions={brain.nextActions} onApply={applyAction} onAutoImprove={autoImprove} />
          {lint.length ? (
            <div className="card">
              <h3>Lint</h3>
              <ul className="small" style={{ marginTop: 0 }}>
                {lint.map((w) => <li key={w}>{w}</li>)}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
