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

Run commands from the repository root in PowerShell. Install the backend dependencies in a virtual environment. Configure the backend-only root `.env` with the fields in `backend/app/settings.py`. For the Compose stack, set `supabase_uri=postgresql://postgres:postgrespassword@127.0.0.1:5432/rag_kg_test`, `QDRANT_URL=http://127.0.0.1:6333`, and `neo4j_db_uri=bolt://127.0.0.1:7687`. Set `QDRANT_API_KEY=` for the local unauthenticated service. Use the plain `postgresql://` URL so Alembic can use its synchronous driver. Use a dedicated JWT signing secret and configured model-provider credentials.

```powershell
python -m venv venv
.\venv\Scripts\python -m pip install -r requirements.txt
.\venv\Scripts\python -m pip install alembic asyncpg psycopg2-binary "sqlalchemy[asyncio]" python-jose "passlib[argon2]" email-validator openai neo4j
docker compose -f docker-compose.test.yml up -d
.\venv\Scripts\python -m alembic upgrade head
```

The test Compose stack exposes PostgreSQL on 5432 (database `rag_kg_test`), Qdrant on 6333, and Neo4j Bolt on 7687. Compose credentials are in the YAML file. Create the Qdrant collection `rag-kg` with a 384-dimensional cosine vector for all-MiniLM-L6-v2 before ingestion. For a fresh instance, create the collection once, then initialize its payload indexes and start FastAPI.

```powershell
Invoke-RestMethod -Method Put -Uri http://127.0.0.1:6333/collections/rag-kg -ContentType application/json -Body '{"vectors":{"size":384,"distance":"Cosine"}}'
.\venv\Scripts\python -m backend.app.database.qdrant_index
.\venv\Scripts\python -m uvicorn backend.app.main:app --port 8000
```

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 and sign in with a development account. Create accounts through `POST /api/signup` in http://localhost:8000/docs. The frontend needs only `VITE_API_BASE_URL`, which defaults to http://localhost:8000. Set it in `frontend/.env.local` to override. Run `npm run build` from `frontend` for the production bundle.
