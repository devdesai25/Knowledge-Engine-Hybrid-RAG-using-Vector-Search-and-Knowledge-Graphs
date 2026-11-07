# Knowledge Engine — Research Notebook (Hybrid RAG Frontend)

A calm, warm, editorial reading and research interface for enterprise Hybrid RAG (Vector Search + BM25 + Multi-Hop Knowledge Graphs).

Built with **React 18**, **Vite**, **TypeScript**, **Tailwind CSS**, **d3-force**, and **TanStack Query**.

---

## Design System & Tokens

Designed to feel like a high-grade reading application or research notebook — without typical AI product tropes (no purples/blue gradients, no glowing spinners, no chat bubbles, no "Ask AI" copy).

### Color Tokens
Mapped as CSS variables in `src/index.css` and configured in `tailwind.config.js`:

| Token | CSS Variable | Hex Value | Role |
|---|---|---|---|
| Page Background | `--bg` | `#FBF6EE` | Warm Oat page background |
| Surface | `--surface` | `#FFFDF9` | Card surfaces, inputs, reading panels |
| Sunken | `--sunken` | `#F3EBDD` | Side panels, code blocks, secondary containers |
| Border | `--border` | `#E6DBC9` | Warm 1px subtle borders |
| Body Text | `--text` | `#2B2622` | Deep umber primary typography |
| Muted | `--muted` | `#7A6F63` | Subtitles, labels, secondary details |
| Accent | `--accent` | `#D9683B` | Terracotta primary buttons, links, active rings |
| Accent Hover | `--accent-hover` | `#C2562B` | Hover terracotta state |
| Accent Soft | `--accent-soft` | `#F9DFD0` | Highlighted footnote cards, selected list items |

### Retrieval Source Badges & Citation Markers
| Source Type | Fill Color | Text Color | Role |
|---|---|---|---|
| **Vector** | `#DDE8D5` | `#3F5A36` | Sage — Dense vector semantic search passages |
| **Keyword** | `#F6E7B4` | `#7A5C0E` | Butter — BM25 / PostgreSQL full-text search candidates |
| **Graph** | `#D6E4EE` | `#2F5670` | Dusty Blue — Neo4j multi-hop entity relationships |
| **Notice / Error** | `#F4D5D5` | `#8A3030` | Rose — Pipeline warnings & network notices |

### Typography
- **Headings**: `Fraunces` (warm editorial serif)
- **Body & UI**: `DM Sans` (clean, generous 1.6 line height)
- **Scores, IDs & Code**: `JetBrains Mono`

---

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── LeftSidebar.tsx            # Sunken sidebar: app brand, new inquiry, past questions, nav
│   │   ├── research/
│   │   │   ├── QuestionAnswerView.tsx     # Center column: question input, document-style text, footnotes
│   │   │   ├── SourcesPanel.tsx           # Collapsible side panel / mobile bottom sheet (Passages & Graph)
│   │   │   └── KnowledgeGraphView.tsx     # Interactive d3-force pastel node hops with terracotta highlight
│   │   └── ui/
│   │       ├── SourceBadge.tsx            # Sage/Butter/Dusty Blue source pills & inline footnote markers
│   │       ├── button.tsx                 # Terracotta 6px radius buttons
│   │       └── input.tsx                  # Flat 8px radius inputs
│   ├── lib/
│   │   ├── api.ts                         # Typed client (POST /query, GET /documents, POST /documents/upload)
│   │   └── utils.ts                       # ClassName merge utility
│   ├── pages/
│   │   ├── ResearchNotebook.tsx           # 3-column editorial research layout
│   │   └── DocumentsView.tsx              # Flat document catalog & multi-file ingestion table
│   ├── App.tsx                            # Client routes (/ & /documents)
│   ├── index.css                          # Color variables, serif headings, line height 1.6
│   └── main.tsx
├── tailwind.config.js                     # Token mapping, font families, max-w-prose (68ch)
└── vite.config.ts                         # Manual chunking (react, d3-force, markdown, query)
```

---

## Running the Application

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Installation
```bash
cd frontend
npm install
```

### 3. Environment Variables
Create `.env` in the `frontend` folder:
```bash
VITE_API_URL=http://localhost:8000
```
- If `VITE_API_URL` is omitted, the client routes to `http://localhost:8000`.
- If the backend is offline, the client automatically supplies rich editorial mock responses so you can inspect all states immediately.

### 4. Start Dev Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

### 5. Production Build
```bash
npm run build
```
Generates optimized code-split bundles into `frontend/dist`.
