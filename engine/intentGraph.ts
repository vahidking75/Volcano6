import type { PromptFieldKey, PromptFields } from './promptSchema';
import { EMPTY_FIELDS } from './promptSchema';
import { addSmart, guessField } from './tokenRouter';

export type EdgeRel = 'refines' | 'supports' | 'contrasts' | 'requires';

export type IntentNode = {
  id: string;
  field: PromptFieldKey;
  text: string;
  weight: number; // 0..1
  locked?: boolean;
};

export type IntentEdge = {
  id: string;
  from: string;
  to: string;
  rel: EdgeRel;
};

export type IntentGraph = {
  nodes: IntentNode[];
  edges: IntentEdge[];
};

export function newGraph(): IntentGraph {
  return { nodes: [], edges: [] };
}

export function addNode(graph: IntentGraph, node: Omit<IntentNode, 'id'>): IntentGraph {
  const id = globalThis.crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
  return { ...graph, nodes: [...graph.nodes, { ...node, id }] };
}

export function removeNode(graph: IntentGraph, nodeId: string): IntentGraph {
  return {
    nodes: graph.nodes.filter((n) => n.id !== nodeId),
    edges: graph.edges.filter((e) => e.from !== nodeId && e.to !== nodeId),
  };
}

export function addEdge(graph: IntentGraph, edge: Omit<IntentEdge, 'id'>): IntentGraph {
  const id = globalThis.crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
  const exists = graph.edges.some((e) => e.from === edge.from && e.to === edge.to && e.rel === edge.rel);
  return exists ? graph : { ...graph, edges: [...graph.edges, { ...edge, id }] };
}

export function removeEdge(graph: IntentGraph, edgeId: string): IntentGraph {
  return { ...graph, edges: graph.edges.filter((e) => e.id !== edgeId) };
}

/** Convert graph → PromptFields.
 *  - Subject node(s) join into one subject sentence (highest weight wins as primary).
 *  - Other fields aggregate tokens by weight order.
 */
export function graphToFields(graph: IntentGraph): PromptFields {
  const fields: PromptFields = { ...EMPTY_FIELDS };

  const byField: Record<PromptFieldKey, IntentNode[]> = {
    subject: [], composition: [], camera: [], lighting: [], materials: [],
    style: [], mood: [], color: [], render: [], constraints: [], negative: []
  };

  graph.nodes.forEach((n) => {
    if (!byField[n.field]) return;
    byField[n.field].push(n);
  });

  // subject
  const subjectNodes = byField.subject
    .slice()
    .sort((a, b) => (b.weight - a.weight) || a.text.localeCompare(b.text));
  fields.subject = subjectNodes.length ? subjectNodes[0].text.trim() : '';

  const otherFields = (Object.keys(byField) as PromptFieldKey[]).filter((k) => k !== 'subject');
  otherFields.forEach((k) => {
    const tokens = byField[k]
      .slice()
      .sort((a, b) => (b.weight - a.weight) || a.text.localeCompare(b.text))
      .map((n) => n.text.trim())
      .filter(Boolean);
    (fields as any)[k] = tokens;
  });

  return fields;
}

/** Add token "smartly" into the graph.
 *  - If forced field given: goes there.
 *  - Else uses router guessField. Subject fallback if graph empty.
 */
export function addTokenToGraph(graph: IntentGraph, token: string, forced?: PromptFieldKey): IntentGraph {
  const t = (token ?? '').trim();
  if (!t) return graph;

  const field: PromptFieldKey =
    forced ?? guessField(t) ?? (graph.nodes.length === 0 ? 'subject' : 'style');

  // Dedup by field+text
  const exists = graph.nodes.some((n) => n.field === field && n.text.toLowerCase() === t.toLowerCase());
  if (exists) return graph;

  return addNode(graph, { field, text: t, weight: field === 'subject' ? 1 : 0.85 });
}

/** Create a starter graph from existing fields (migration helper). */
export function fieldsToGraph(fields: PromptFields): IntentGraph {
  let g = newGraph();
  if (fields.subject.trim()) g = addNode(g, { field: 'subject', text: fields.subject.trim(), weight: 1 });

  const keys = Object.keys(fields) as (keyof PromptFields)[];
  keys.forEach((k) => {
    if (k === 'subject') return;
    const arr = (fields as any)[k] as string[];
    if (!Array.isArray(arr)) return;
    arr.forEach((t) => {
      const token = (t ?? '').trim();
      if (!token) return;
      g = addNode(g, { field: k as PromptFieldKey, text: token, weight: 0.8 });
    });
  });
  return g;
}

/** Auto-connect common edges (lightweight “reasoning”):
 *  - style supports mood/color
 *  - camera refines composition
 *  - lighting supports mood
 */
export function autoWire(graph: IntentGraph): IntentGraph {
  const nodes = graph.nodes;
  const by = (f: PromptFieldKey) => nodes.filter((n) => n.field === f);
  let g = { ...graph };

  const style = by('style');
  const mood = by('mood');
  const color = by('color');
  const camera = by('camera');
  const composition = by('composition');
  const lighting = by('lighting');

  const addPair = (from: IntentNode[], to: IntentNode[], rel: EdgeRel) => {
    from.slice(0, 2).forEach((a) => {
      to.slice(0, 2).forEach((b) => {
        g = addEdge(g, { from: a.id, to: b.id, rel });
      });
    });
  };

  addPair(style, mood, 'supports');
  addPair(style, color, 'supports');
  addPair(lighting, mood, 'supports');
  addPair(camera, composition, 'refines');
  return g;
}
