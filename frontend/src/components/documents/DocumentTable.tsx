import React, { useState } from 'react';
import { DocumentItem, DocumentStatus } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText,
  Search,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Layers,
  Calendar,
  User as UserIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentTableProps {
  documents: DocumentItem[];
  isLoading: boolean;
  onDeleteDocument: (id: string, filename: string) => Promise<void>;
  isDeletingId?: string | null;
}

export const DocumentTable: React.FC<DocumentTableProps> = ({
  documents,
  isLoading,
  onDeleteDocument,
  isDeletingId,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DocumentStatus>('all');
  const [deleteConfirmDoc, setDeleteConfirmDoc] = useState<DocumentItem | null>(null);

  // Filter logic
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.filename.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'ready':
        return (
          <Badge variant="success" className="gap-1 text-[11px] font-medium py-0.5">
            <CheckCircle2 className="h-3 w-3" />
            <span>Indexed</span>
          </Badge>
        );
      case 'processing':
        return (
          <Badge variant="warning" className="gap-1 text-[11px] font-medium py-0.5">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
            <span>Parsing &amp; Chunking</span>
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="destructive" className="gap-1 text-[11px] font-medium py-0.5">
            <AlertTriangle className="h-3 w-3" />
            <span>Ingestion Failed</span>
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleDeleteClick = (doc: DocumentItem) => {
    setDeleteConfirmDoc(doc);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmDoc) return;
    const docToDelete = deleteConfirmDoc;
    setDeleteConfirmDoc(null);
    await onDeleteDocument(docToDelete.id, docToDelete.filename);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents by name..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'ready', 'processing', 'failed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors',
                statusFilter === status
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {status === 'all' ? `All (${documents.length})` : status}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Chunks</th>
                <th className="px-4 py-3 hidden md:table-cell">Uploaded By</th>
                <th className="px-4 py-3 hidden sm:table-cell">Date</th>
                {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                // Skeletons
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-4 rounded" />
                        <Skeleton className="h-4 w-48" />
                      </div>
                    </td>
                    <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-4 w-12" /></td>
                    <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-4 w-28" /></td>
                    <td className="px-4 py-3 hidden sm:table-cell"><Skeleton className="h-4 w-20" /></td>
                    {isAdmin && <td className="px-4 py-3 text-right"><Skeleton className="h-7 w-7 rounded ml-auto" /></td>}
                  </tr>
                ))
              ) : filteredDocuments.length === 0 ? (
                // Empty state
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-12 text-center text-muted-foreground">
                    <FolderOpen className="mx-auto h-8 w-8 opacity-40 mb-2" />
                    <p className="text-xs font-semibold text-foreground">No documents found</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {searchQuery
                        ? `No results match "${searchQuery}". Try clearing search.`
                        : 'Upload documents above to populate this tenant knowledge repository.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((doc) => {
                  const isDeleting = isDeletingId === doc.id;
                  return (
                    <tr
                      key={doc.id}
                      className={cn(
                        'group hover:bg-muted/40 transition-colors',
                        isDeleting && 'opacity-50 pointer-events-none'
                      )}
                    >
                      {/* Document Name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground truncate max-w-[220px] sm:max-w-xs md:max-w-sm" title={doc.filename}>
                              {doc.filename}
                            </p>
                            <p className="text-[10px] text-muted-foreground font-mono">
                              ID: {doc.id.slice(0, 12)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        {getStatusBadge(doc.status)}
                      </td>

                      {/* Chunks */}
                      <td className="px-4 py-3 font-mono text-[11px]">
                        {doc.chunks !== undefined && doc.chunks > 0 ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                            <Layers className="h-3 w-3 text-muted-foreground" />
                            {doc.chunks}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">&mdash;</span>
                        )}
                      </td>

                      {/* Uploaded By */}
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                        <div className="flex items-center gap-1.5 truncate max-w-[180px]">
                          <UserIcon className="h-3 w-3 shrink-0 opacity-60" />
                          <span className="truncate">{doc.uploaded_by}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground font-mono text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 shrink-0 opacity-60" />
                          <span>{formatDate(doc.created_at)}</span>
                        </div>
                      </td>

                      {/* Admin Actions */}
                      {isAdmin && (
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            onClick={() => handleDeleteClick(doc)}
                            disabled={isDeleting}
                            title="Delete document and erase vectors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground bg-muted/20">
          <span>
            Showing <strong className="text-foreground">{filteredDocuments.length}</strong> of{' '}
            <strong className="text-foreground">{documents.length}</strong> indexed files
          </span>
          <span className="font-mono text-[10px]">
            Tenant: {user?.tenant.name || 'Default'}
          </span>
        </div>
      </div>

      {/* Confirmation Modal for Document Deletion */}
      {deleteConfirmDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Delete Document?</h3>
                <p className="text-xs text-muted-foreground">
                  This action removes the document from your tenant index.
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-muted p-2.5 border border-border/80 text-xs text-foreground font-mono truncate">
              {deleteConfirmDoc.filename}
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              All corresponding vector embeddings in Qdrant and subgraphs in Neo4j will be deleted from the retrieval pipeline.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setDeleteConfirmDoc(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="text-xs"
                onClick={confirmDelete}
              >
                Delete Document
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
