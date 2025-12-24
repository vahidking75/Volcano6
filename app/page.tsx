import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">
          <div className="badge">VA</div>
          <div>
            <div className="title">Volcano: Prompt Alchemy</div>
            <div className="subtitle">Intent Graph Nodes + online vocabulary + model-aware prompt compiler</div>
          </div>
        </div>
        <div className="row">
          <Link className="btn btnPrimary" href="/alchemy">Open Prompt Alchemy</Link>
        </div>
      </header>

      <div className="grid">
        <section className="card">
          <h3>Core idea: Intent Graph Nodes</h3>
          <div className="small">
            Instead of one long prompt, you build a <b>graph</b> of nodes: <b>Subject</b>, <b>Style</b>, <b>Camera</b>,
            <b>Lighting</b>, <b>Materials</b>, <b>Mood</b>, <b>Color</b>, <b>Constraints</b>, <b>Negatives</b>… then connect them:
            “refines”, “supports”, “contrasts”. Volcano compiles the graph into the best format for your chosen model.
          </div>
        </section>

        <section className="card">
          <h3>Online + smart features</h3>
          <ul className="small" style={{ marginTop: 0 }}>
            <li>Datamuse + ConceptNet word expansion</li>
            <li>Smart token routing into the right node type</li>
            <li>Assistant score + auto-improve actions</li>
            <li>Color-to-words and palette hints</li>
            <li>Reference-image hint extraction (client-side)</li>
            <li>Glossary + style DNA presets</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
