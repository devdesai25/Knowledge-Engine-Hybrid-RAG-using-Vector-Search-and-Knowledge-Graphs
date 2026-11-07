import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { api, DocumentItem } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  UploadCloud,
  FileText,
  ArrowLeft,
  RotateCcw,
  Layers,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react';
import { toast } from 'sonner';

export const DocumentsView: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocs = async () => {
    setIsLoading(true);
    try {
      const data = await api.getDocuments();
      setDocuments(data);
    } catch {
      toast.error('Failed to load documents catalog.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleFileUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const result = await api.uploadDocuments(files);
      if (result.documents) {
        setDocuments((prev) => [...result.documents, ...prev]);
      } else {
        await fetchDocs();
      }
      toast.success(`Successfully uploaded ${result.uploaded || files.length} document${files.length === 1 ? '' : 's'}.`);
    } catch {
      toast.error('Failed to complete document ingestion.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const getStatusBadge = (status: DocumentItem['status']) => {
    switch (status) {
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium px-2 py-0.5 rounded-btn bg-[#DDE8D5] text-[#3F5A36] border border-[#CADBBE]">
            <CheckCircle2 className="h-3 w-3" /> Indexed
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium px-2 py-0.5 rounded-btn bg-[#F6E7B4] text-[#7A5C0E] border border-[#E8D498]">
            <Clock className="h-3 w-3 animate-pulse" /> Chunking
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium px-2 py-0.5 rounded-btn bg-[#F4D5D5] text-[#8A3030] border border-[#E5BCBC]">
            <AlertTriangle className="h-3 w-3" /> Failed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-8 lg:p-12 max-w-5xl mx-auto w-full space-y-8">
      {/* Top Header & Navigation Back */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <NavLink
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-accent mb-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Research Notebook</span>
          </NavLink>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-text tracking-tight">
            Document Repository
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Ingest and inspect enterprise texts indexed into vector and knowledge-graph pipelines.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDocs}
          disabled={isLoading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-btn border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text hover:bg-sunken transition-colors shadow-xs"
        >
          <RotateCcw className={cn('h-3.5 w-3.5 text-accent', isLoading && 'animate-spin')} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          'group relative flex flex-col items-center justify-center rounded-card border border-dashed p-8 text-center cursor-pointer transition-all duration-150',
          isDragOver
            ? 'border-accent bg-accent-soft/30'
            : 'border-border bg-surface hover:border-accent hover:bg-sunken/40',
          isUploading && 'pointer-events-none opacity-60'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.xlsx,.md,.txt,.csv,.json"
          onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
          className="hidden"
        />

        <div className="flex h-11 w-11 items-center justify-center rounded-btn bg-sunken text-accent mb-3 border border-border">
          <UploadCloud className="h-5 w-5" />
        </div>

        <h3 className="font-serif text-base font-semibold text-text">
          {isDragOver ? 'Drop files to ingest' : 'Add documents to the knowledge index'}
        </h3>

        <p className="mt-1 text-xs text-muted max-w-sm leading-relaxed">
          Drag &amp; drop PDF, DOCX, XLSX, Markdown, or text files, or browse from your computer.
        </p>

        <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-muted">
          <span>Supported formats:</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">PDF</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">DOCX</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">MD</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">TXT</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">CSV</span>
        </div>
      </div>

      {/* Documents List Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted px-1">
          <span className="font-semibold text-text uppercase tracking-wider text-[11px]">
            Ingested Documents ({documents.length})
          </span>
          <span className="font-mono text-[11px]">
            {documents.filter((d) => d.status === 'ready').length} active
          </span>
        </div>

        <div className="rounded-card border border-border bg-surface overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-sunken/60 font-mono text-[11px] text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Document Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Chunks</th>
                <th className="px-4 py-3 hidden sm:table-cell">Size</th>
                <th className="px-4 py-3 hidden md:table-cell">Ingested</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {isLoading && documents.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <div className="h-4 bg-sunken rounded animate-pulse w-48" />
                    </td>
                    <td className="px-4 py-3.5"><div className="h-4 bg-sunken rounded animate-pulse w-16" /></td>
                    <td className="px-4 py-3.5"><div className="h-4 bg-sunken rounded animate-pulse w-10" /></td>
                    <td className="px-4 py-3.5 hidden sm:table-cell"><div className="h-4 bg-sunken rounded animate-pulse w-14" /></td>
                    <td className="px-4 py-3.5 hidden md:table-cell"><div className="h-4 bg-sunken rounded animate-pulse w-24" /></td>
                  </tr>
                ))
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted">
                    <FolderOpen className="mx-auto h-7 w-7 opacity-40 mb-1.5" />
                    <p className="font-serif text-sm text-text">No documents in repository</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      Upload files above to populate the vector and graph retrieval indexes.
                    </p>
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-sunken/40 transition-colors">
                    {/* Filename */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-accent" />
                        <span className="font-medium text-text truncate max-w-xs md:max-w-md" title={doc.filename}>
                          {doc.filename}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {getStatusBadge(doc.status)}
                    </td>

                    {/* Chunks */}
                    <td className="px-4 py-3.5 font-mono text-[11px] text-text">
                      {doc.chunks !== undefined && doc.chunks > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Layers className="h-3 w-3 text-muted" />
                          {doc.chunks}
                        </span>
                      ) : (
                        <span className="text-muted">&mdash;</span>
                      )}
                    </td>

                    {/* Size */}
                    <td className="px-4 py-3.5 hidden sm:table-cell font-mono text-[11px] text-muted">
                      {doc.size || 'N/A'}
                    </td>

                    {/* Ingestion Date */}
                    <td className="px-4 py-3.5 hidden md:table-cell font-mono text-[11px] text-muted whitespace-nowrap">
                      {new Date(doc.uploaded_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
