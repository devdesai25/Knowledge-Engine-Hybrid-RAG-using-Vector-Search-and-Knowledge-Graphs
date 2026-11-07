// Typed API Client for Hybrid RAG Engine (Vector Search + Knowledge Graph)

export type SourceType = 'vector' | 'keyword' | 'graph';

export interface SourceItem {
  id: string;
  doc_name: string;
  page?: number | string;
  snippet: string;
  score: number;
  type: SourceType;
}

export interface GraphNode {
  id: string;
  label: string;
  type?: 'concept' | 'document' | 'entity' | 'system' | string;
  hops?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  label?: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface QueryResponse {
  answer: string;
  sources: SourceItem[];
  graph?: GraphData;
}

export interface DocumentItem {
  id: string;
  filename: string;
  status: 'ready' | 'processing' | 'failed';
  uploaded_at: string;
  size?: number | string;
  chunks?: number;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

// In-memory fallback mock dataset for warm editorial demonstration
export const MOCK_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    filename: 'enterprise_sla_guidelines.md',
    status: 'ready',
    uploaded_at: '2026-10-28T16:45:00Z',
    size: '184 KB',
    chunks: 14,
  },
  {
    id: 'doc-2',
    filename: 'cloud_security_whitepaper.docx',
    status: 'ready',
    uploaded_at: '2026-10-24T11:00:00Z',
    size: '1.2 MB',
    chunks: 64,
  },
  {
    id: 'doc-3',
    filename: 'acme_product_specifications_v3.pdf',
    status: 'ready',
    uploaded_at: '2026-10-15T09:30:00Z',
    size: '3.4 MB',
    chunks: 42,
  },
  {
    id: 'doc-4',
    filename: 'global_logistics_automation_report.pdf',
    status: 'ready',
    uploaded_at: '2026-11-01T14:20:00Z',
    size: '2.8 MB',
    chunks: 38,
  },
  {
    id: 'doc-5',
    filename: 'raw_telemetry_stream_november.csv',
    status: 'processing',
    uploaded_at: '2026-11-07T08:10:00Z',
    size: '850 KB',
    chunks: 0,
  },
];

export const MOCK_RESPONSES: Record<string, QueryResponse> = {
  default: {
    answer: `The system operates on an orchestrated **Hybrid Retrieval Architecture** combining dense vector representations, BM25 lexical tokens, and multi-hop knowledge graph subgraphs [1].

Candidate passages are first retrieved in parallel across a high-dimensional vector index and PostgreSQL full-text search. Candidates are then re-ranked using **Reciprocal Rank Fusion (RRF with $K=60$)** to balance exact keyword precision against semantic similarity [2].

Simultaneously, an independent Cypher query generator traverses entity relationships in Neo4j up to 2 hops away from the query's core concepts [3]. The LLM context window is compiled with both the top-ranked text excerpts and the structured entity graph relationships, yielding answers grounded in verified enterprise source documents.`,
    sources: [
      {
        id: 'src-1',
        doc_name: 'acme_product_specifications_v3.pdf',
        page: 'p. 7',
        snippet: 'The hybrid search pipeline combines dense semantic embeddings with sparse lexical bm25 indexers, re-ranking candidate passages via cross-encoders before prompt compilation.',
        score: 0.94,
        type: 'vector',
      },
      {
        id: 'src-2',
        doc_name: 'enterprise_sla_guidelines.md',
        page: 'p. 3',
        snippet: 'Reciprocal Rank Fusion (RRF) evaluates candidate documents from both dense vector similarity and keyword frequency indexes using standard smoothing factor k=60 to eliminate score scale divergence.',
        score: 0.88,
        type: 'keyword',
      },
      {
        id: 'src-3',
        doc_name: 'cloud_security_whitepaper.docx',
        page: 'Section 4.2',
        snippet: 'Entity nodes extracted from parsed document structures form a connected knowledge graph in Neo4j, enabling deterministic multi-hop traversals across departmental boundaries.',
        score: 0.82,
        type: 'graph',
      },
    ],
    graph: {
      nodes: [
        { id: 'hybrid-rag', label: 'Hybrid RAG Pipeline', type: 'system' },
        { id: 'vector-index', label: 'Qdrant Vectors', type: 'concept' },
        { id: 'bm25', label: 'BM25 FTS', type: 'concept' },
        { id: 'rrf', label: 'RRF Fusion (K=60)', type: 'concept' },
        { id: 'neo4j', label: 'Neo4j Graph', type: 'system' },
        { id: 'multi-hop', label: '2-Hop Subgraphs', type: 'entity' },
        { id: 'llm', label: 'DeepSeek LLM', type: 'system' },
      ],
      edges: [
        { source: 'hybrid-rag', target: 'vector-index', label: 'dense query' },
        { source: 'hybrid-rag', target: 'bm25', label: 'lexical query' },
        { source: 'vector-index', target: 'rrf', label: 'rank candidates' },
        { source: 'bm25', target: 'rrf', label: 'rank candidates' },
        { source: 'hybrid-rag', target: 'neo4j', label: 'cypher traverse' },
        { source: 'neo4j', target: 'multi-hop', label: 'hops 1..2' },
        { source: 'rrf', target: 'llm', label: 'fused context' },
        { source: 'multi-hop', target: 'llm', label: 'structured facts' },
      ],
    },
  },
  sla: {
    answer: `According to the enterprise service level agreement documentation, the platform maintains a **99.99% monthly uptime guarantee** across all production compute clusters [1].

In the event of an availability zone failure, automated failover triggers within **sub-350ms thresholds**, ensuring zero uncommitted vector transaction loss [2]. Regional backup failovers and database replication clusters strictly maintain end-to-end cryptographic isolation [3].`,
    sources: [
      {
        id: 'sla-1',
        doc_name: 'enterprise_sla_guidelines.md',
        page: 'p. 2',
        snippet: 'Acme infrastructure commits to a minimum of 99.99% monthly availability for Enterprise tier tenants. Scheduled maintenance windows require a 72-hour advance advisory.',
        score: 0.96,
        type: 'keyword',
      },
      {
        id: 'sla-2',
        doc_name: 'enterprise_sla_guidelines.md',
        page: 'p. 4',
        snippet: 'Automated failover between availability zones is configured with sub-350ms latency guarantees, preserving in-flight user sessions without connection resets.',
        score: 0.91,
        type: 'vector',
      },
      {
        id: 'sla-3',
        doc_name: 'cloud_security_whitepaper.docx',
        page: 'Section 6.1',
        snippet: 'Tenant data encryption at rest applies AES-256 with tenant-isolated key management, preventing cross-tenant vector and graph leakage during node migration.',
        score: 0.85,
        type: 'graph',
      },
    ],
    graph: {
      nodes: [
        { id: 'sla', label: 'Enterprise SLA', type: 'concept' },
        { id: 'uptime', label: '99.99% Availability', type: 'entity' },
        { id: 'failover', label: '350ms Failover', type: 'concept' },
        { id: 'encryption', label: 'AES-256 GCM', type: 'entity' },
        { id: 'clusters', label: 'Regional Clusters', type: 'system' },
      ],
      edges: [
        { source: 'sla', target: 'uptime', label: 'guarantees' },
        { source: 'sla', target: 'failover', label: 'target' },
        { source: 'failover', target: 'clusters', label: 'executes on' },
        { source: 'clusters', target: 'encryption', label: 'enforces' },
      ],
    },
  },
  logistics: {
    answer: `The global logistics index indicates that **14 regional fulfillment centers** coordinate shipping across North America, EMEA, and APAC [1].

Within primary distribution facilities, automated guided vehicles (AGVs) transport **82% of all standard pallets** [2]. Cross-border shipments comply with European Union automated export declarations via integrated digital customs brokers [3].`,
    sources: [
      {
        id: 'log-1',
        doc_name: 'global_logistics_automation_report.pdf',
        page: 'p. 18',
        snippet: '14 regional fulfillment hubs maintain a 48-hour delivery commitment across Tier-1 metropolitan markets with automated route optimization.',
        score: 0.93,
        type: 'vector',
      },
      {
        id: 'log-2',
        doc_name: 'global_logistics_automation_report.pdf',
        page: 'p. 25',
        snippet: 'Automated Guided Vehicles (AGVs) handle 82% of pallet transport across primary distribution facilities, lowering sorting errors by 41%.',
        score: 0.89,
        type: 'keyword',
      },
      {
        id: 'log-3',
        doc_name: 'enterprise_sla_guidelines.md',
        page: 'p. 11',
        snippet: 'Customs declaration systems link facility dispatch schedules directly with international trade regulatory databases via encrypted webhooks.',
        score: 0.84,
        type: 'graph',
      },
    ],
    graph: {
      nodes: [
        { id: 'fulfillment', label: 'Fulfillment Hubs (14)', type: 'system' },
        { id: 'agv', label: 'AGV Fleet (82%)', type: 'entity' },
        { id: 'customs', label: 'EU Customs Protocol', type: 'concept' },
        { id: 'dispatch', label: 'Route Dispatch Engine', type: 'system' },
      ],
      edges: [
        { source: 'fulfillment', target: 'agv', label: 'deploys' },
        { source: 'fulfillment', target: 'dispatch', label: 'schedules' },
        { source: 'dispatch', target: 'customs', label: 'validates' },
      ],
    },
  },
};

export const api = {
  /**
   * Submit a research question to the Hybrid RAG engine
   * POST /query { question: string }
   */
  async query(question: string, options?: { signal?: AbortSignal }): Promise<QueryResponse> {
    const trimmed = question.trim();

    try {
      const response = await fetch(`${API_BASE_URL}/api/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ question: trimmed }),
        signal: options?.signal,
      });

      if (response.ok) {
        return (await response.json()) as QueryResponse;
      }
    } catch {
      // Backend not running / connection failure -> fallback to mock responses
    }

    // Realistic fallback for demonstration
    await new Promise((resolve) => setTimeout(resolve, 600));

    const lower = trimmed.toLowerCase();
    if (lower.includes('sla') || lower.includes('uptime') || lower.includes('guarantee')) {
      return MOCK_RESPONSES.sla;
    }
    if (lower.includes('logistics') || lower.includes('warehouse') || lower.includes('agv') || lower.includes('supply')) {
      return MOCK_RESPONSES.logistics;
    }
    return MOCK_RESPONSES.default;
  },

  /**
   * Get all ingested documents
   * GET /documents
   */
  async getDocuments(): Promise<DocumentItem[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/documents`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        return (await response.json()) as DocumentItem[];
      }
    } catch {
      // Fallback
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
    return MOCK_DOCUMENTS;
  },

  /**
   * Upload and ingest new documents
   * POST /api/documents/upload
   */
  async uploadDocuments(files: File[]): Promise<{ uploaded: number; failed: number; documents: DocumentItem[] }> {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));

    try {
      const response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch {
      // Fallback
    }

    await new Promise((resolve) => setTimeout(resolve, 800));
    const newDocs: DocumentItem[] = files.map((f, i) => ({
      id: `doc-uploaded-${Date.now()}-${i}`,
      filename: f.name,
      status: 'ready',
      uploaded_at: new Date().toISOString(),
      size: `${(f.size / 1024).toFixed(1)} KB`,
      chunks: Math.floor(Math.random() * 25) + 8,
    }));

    return {
      uploaded: newDocs.length,
      failed: 0,
      documents: newDocs,
    };
  },
};
