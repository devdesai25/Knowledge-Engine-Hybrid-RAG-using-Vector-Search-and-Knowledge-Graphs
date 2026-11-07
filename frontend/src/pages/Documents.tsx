import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/api';
import { DocumentItem, UploadResponse } from '@/types';
import { DocumentDropzone } from '@/components/documents/DocumentDropzone';
import { DocumentTable } from '@/components/documents/DocumentTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Files,
  Layers,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';

export const Documents: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const tenantId = user?.tenant.id || 'default';
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch tenant documents
  const {
    data: documents = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<DocumentItem[]>({
    queryKey: ['documents', tenantId],
    queryFn: () => api.documents.getDocuments(),
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => api.documents.uploadDocuments(files),
    onSuccess: (response: UploadResponse) => {
      queryClient.invalidateQueries({ queryKey: ['documents', tenantId] });
      const totalUploaded = response.uploaded || 0;
      const totalFailed = response.failed || 0;

      if (totalFailed === 0) {
        toast.success(`Successfully uploaded and indexed ${totalUploaded} document${totalUploaded === 1 ? '' : 's'}!`);
      } else {
        toast.warning(`Ingestion finished: ${totalUploaded} indexed, ${totalFailed} failed.`);
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to upload documents.');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.documents.deleteDocument(id),
    onMutate: (id) => {
      setDeletingId(id);
    },
    onSuccess: (_, id) => {
      queryClient.setQueryData<DocumentItem[]>(['documents', tenantId], (old) =>
        old ? old.filter((doc) => doc.id !== id) : []
      );
      toast.success('Document deleted and vectors purged.');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete document.');
    },
    onSettled: () => {
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: ['documents', tenantId] });
    },
  });

  const handleUpload = async (files: File[]) => {
    await uploadMutation.mutateAsync(files);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch {
      // error handled in mutation
    }
  };

  // Metrics computation
  const totalChunks = documents.reduce((acc, doc) => acc + (doc.chunks || 0), 0);
  const readyCount = documents.filter((doc) => doc.status === 'ready').length;
  const processingCount = documents.filter((doc) => doc.status === 'processing').length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Document Knowledge Base
            </h1>
            <Badge variant="outline" className="font-mono text-[10px]">
              {user?.tenant.name}
            </Badge>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Manage multi-modal enterprise files ingested into the Hybrid RAG and Knowledge Graph engine.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading || isRefetching}
          className="self-start sm:self-auto text-xs gap-1.5"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Documents</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Files className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {isLoading ? '...' : documents.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {readyCount} ready for retrieval queries
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Indexed Text Chunks</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {isLoading ? '...' : totalChunks}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Dense vectors stored in Qdrant cluster
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Pipeline Ingestion</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {processingCount > 0 ? (
              <span className="text-amber-600 dark:text-amber-400 font-mono text-xl">
                {processingCount} processing
              </span>
            ) : (
              '100% Synced'
            )}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Docling parser &amp; Neo4j graph entity extractor
          </p>
        </div>
      </div>

      {/* Upload Dropzone Section */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Ingest Knowledge
        </h2>
        <DocumentDropzone
          onUpload={handleUpload}
          isUploading={uploadMutation.isPending}
        />
      </section>

      {/* Documents Table Section */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Tenant Document Repository
        </h2>
        <DocumentTable
          documents={documents}
          isLoading={isLoading}
          onDeleteDocument={handleDelete}
          isDeletingId={deletingId}
        />
      </section>
    </div>
  );
};
