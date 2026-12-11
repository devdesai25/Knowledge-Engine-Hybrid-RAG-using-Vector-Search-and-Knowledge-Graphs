import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { SignOutButton } from '@/components/layout/SignOutButton';
import { api, DocumentItem, UploadResult } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  UploadCloud,
  FileText,
  ArrowLeft,
  RotateCcw,
  Layers,
  CheckCircle2,
  FolderOpen,
} from 'lucide-react';


export const DocumentsView: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [result, setResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [catalogError, setCatalogError] = useState('');
  const generation = useRef(0);

  const fetchDocs = async () => {
    const request = ++generation.current;
    setIsLoading(true);
    setCatalogError('');
    try {
      const data = await api.getDocuments();
      if (request === generation.current) setDocuments(data);
    } catch (err) {
      if (request === generation.current) setCatalogError(err instanceof Error ? err.message : 'Catalog unavailable.');
    } finally {
      if (request === generation.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleFileUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    if (isUploading) return;
    setIsUploading(true);
    setResult(null);
    setUploadError('');
    try {
      const batch = await api.uploadDocuments(files);
      setResult(batch);
      if (batch.uploaded > 0) await fetchDocs();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Document ingestion failed.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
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

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-8 lg:p-12 max-w-5xl mx-auto w-full space-y-8">
      {/* Top Header & Navigation Back */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <NavLink
            to="/research"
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

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchDocs}
            disabled={isLoading}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-btn border border-border bg-surface px-3 text-xs font-medium text-text hover:bg-sunken transition-colors shadow-xs"
          >
            <RotateCcw className={cn('h-3.5 w-3.5 text-accent', isLoading && 'animate-spin')} />
            <span>Refresh</span>
          </button>
          <SignOutButton className="min-h-11 rounded-btn px-3 text-xs hover:bg-sunken" />
        </div>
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

        <div className="mt-3 flex flex-wrap justify-center items-center gap-1.5 font-mono text-[10px] text-muted">
          <span>Supported formats:</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">PDF</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">DOCX</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">MD</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">TXT</span>
          <span className="bg-sunken px-1.5 py-0.5 rounded border border-border">CSV</span>
        </div>
      </div>

      {uploadError && <p role="alert">{uploadError}</p>}
      {result && <section aria-live="polite" className="rounded-card border border-border p-4 text-sm">
        <p>{result.uploaded} uploaded · {result.failed} failed</p>
        <ul>{result.details.map((file, index) => <li key={index} className="[overflow-wrap:anywhere]">
          {file.filename} — {file.status === 'success' ? `Uploaded (${file.chunks} chunks)` : `Failed: ${file.error}`}
        </li>)}</ul>
      </section>}

      {/* Documents List Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted px-1">
          <span className="font-semibold text-text uppercase tracking-wider text-[11px]">
            Ingested Documents {!(catalogError || isLoading) && `(${documents.length})`}
          </span>

        </div>

        <div className="rounded-card border border-border bg-surface overflow-x-auto shadow-xs">
          <table className="w-full table-fixed text-left text-xs">
            <thead className="border-b border-border bg-sunken/60 font-mono text-[11px] text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Document Name</th>
                <th className="px-2 sm:px-4 py-3 w-20">Status</th>
                <th className="px-2 sm:px-4 py-3 w-16">Chunks</th>
                <th className="px-4 py-3 hidden sm:table-cell w-24">Size</th>
                <th className="px-4 py-3 hidden md:table-cell w-32">Ingested</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/60">
              {catalogError ? <tr><td role="alert" colSpan={5} className="p-4">{catalogError}</td></tr> : isLoading && documents.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3.5">
                      <div className="h-4 bg-sunken rounded animate-pulse w-48 max-w-full" />
                    </td>
                    <td className="px-4 py-3.5"><div className="h-4 bg-sunken rounded animate-pulse w-16 max-w-full" /></td>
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
                        <span className="font-medium text-text min-w-0 [overflow-wrap:anywhere]" title={doc.filename}>
                          {doc.filename}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-2 sm:px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-muted"><CheckCircle2 className="h-3 w-3" />Stored</span>
                    </td>

                    {/* Chunks */}
                    <td className="px-2 sm:px-4 py-3.5 font-mono text-[11px] text-text">
                      {doc.chunks !== undefined ? (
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
