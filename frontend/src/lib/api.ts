import { apiClient } from '@/api/client';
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
  uploaded_at: string;
  size?: number | string;
  chunks: number;
}

export interface UploadResult {
  uploaded: number;
  failed: number;
  details: Array<{ filename: string; status: 'success' | 'failed'; error?: string; chunks?: number }>;
}

export const api = {
  async query(query: string, signal: AbortSignal): Promise<QueryResponse> {
    const answer = await apiClient<unknown>('/api/query', {
      method: 'POST', body: JSON.stringify({ query }), signal,
    });
    if (typeof answer !== 'string') throw new Error('Unexpected query response.');
    return { answer, sources: [] };
  },
  getDocuments: () => apiClient<DocumentItem[]>('/api/documents'),
  uploadDocuments(files: File[]) {
    const body = new FormData();
    files.forEach(file => body.append('files', file));
    return apiClient<UploadResult>('/api/documents/upload', { method: 'POST', body });
  },
};
