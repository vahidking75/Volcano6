# Volcano: Prompt Alchemy (V6)

A clean rewrite of Volcano built around **Intent Graph Nodes**: a prompt is a graph of structured nodes (subject, style, camera, lighting, etc.)
plus relationships (refines / supports / contrasts). The app compiles that graph into best-practice prompts for:

- ChatGPT **Image Gen 1.5** (descriptive, sentence-friendly)
- **Nano Banana Pro** (dense structured prompt, supports negatives)

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Push to GitHub → import in Vercel → Deploy.  
No environment variables required (projects saved in localStorage).

## Free online APIs
- Datamuse (synonyms/related words) via `/api/datamuse?q=...`
- ConceptNet (concept relations) via `/api/conceptnet?q=...`
