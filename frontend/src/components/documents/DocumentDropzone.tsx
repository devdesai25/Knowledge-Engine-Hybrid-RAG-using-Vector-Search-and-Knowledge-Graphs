import React, { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  UploadCloud,
  FileText,
  X,
  Lock,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface DocumentDropzoneProps {
  onUpload: (files: File[]) => Promise<void>;
  isUploading: boolean;
}

const ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.xlsx', '.pptx', '.txt', '.md', '.html', '.csv', '.json'];
const MAX_FILE_SIZE_MB = 25;

export const DocumentDropzone: React.FC<DocumentDropzoneProps> = ({
  onUpload,
  isUploading,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [isDragOver, setIsDragOver] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validateAndQueueFiles = (fileList: FileList | File[]) => {
    const filesToAdd: File[] = [];
    const filesArray = Array.from(fileList);

    for (const file of filesArray) {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!ACCEPTED_EXTENSIONS.includes(ext)) {
        toast.error(`"${file.name}" has unsupported format. Accepted: PDF, DOCX, XLSX, TXT, MD, CSV, JSON.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB}MB size limit.`);
        continue;
      }
      if (queuedFiles.some((f) => f.name === file.name)) {
        continue; // duplicate
      }
      filesToAdd.push(file);
    }

    if (filesToAdd.length > 0) {
      setQueuedFiles((prev) => [...prev, ...filesToAdd]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isAdmin || isUploading) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndQueueFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndQueueFiles(e.target.files);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeQueuedFile = (index: number) => {
    setQueuedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStartUpload = async () => {
    if (queuedFiles.length === 0 || isUploading) return;
    try {
      await onUpload(queuedFiles);
      setQueuedFiles([]);
    } catch {
      // error handled in caller
    }
  };

  // If user is member, show read-only notice
  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-border/80 bg-muted/30 p-5 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2">
          <Lock className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">Upload Restricted</h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
          You are signed in as a <strong className="text-foreground">Member</strong> of {user?.tenant.name}. Only organization administrators can ingest or delete documents.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Drag & Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          'group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 sm:p-8 text-center cursor-pointer transition-all',
          isDragOver
            ? 'border-primary bg-primary/5 scale-[1.005]'
            : 'border-border/80 bg-card hover:border-primary/50 hover:bg-muted/30',
          isUploading && 'pointer-events-none opacity-60'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.html,.csv,.json"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-3 group-hover:scale-105 transition-transform">
          <UploadCloud className="h-6 w-6" />
        </div>

        <h3 className="text-sm font-semibold text-foreground">
          {isDragOver ? 'Drop your enterprise files here' : 'Drag & drop enterprise documents, or browse'}
        </h3>

        <p className="mt-1 text-xs text-muted-foreground max-w-sm">
          Files will be parsed with <span className="font-semibold text-foreground">Docling</span>, chunked, and dual-indexed into <span className="font-semibold text-foreground">Qdrant Vectors</span> and <span className="font-semibold text-foreground">Neo4j Graph</span>.
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted-foreground font-mono">
          <Badge variant="outline" className="text-[10px] py-0">PDF</Badge>
          <Badge variant="outline" className="text-[10px] py-0">DOCX</Badge>
          <Badge variant="outline" className="text-[10px] py-0">XLSX</Badge>
          <Badge variant="outline" className="text-[10px] py-0">MD / TXT</Badge>
          <Badge variant="outline" className="text-[10px] py-0">CSV / JSON</Badge>
          <span className="text-muted-foreground/70 font-sans ml-1">(up to {MAX_FILE_SIZE_MB}MB each)</span>
        </div>
      </div>

      {/* Queued Files Preview & Ingest Button */}
      {queuedFiles.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <h4 className="text-xs font-semibold text-foreground">
                Ready for Ingestion ({queuedFiles.length} file{queuedFiles.length === 1 ? '' : 's'})
              </h4>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-muted-foreground hover:text-destructive"
              onClick={() => setQueuedFiles([])}
              disabled={isUploading}
            >
              Clear Queue
            </Button>
          </div>

          <div className="divide-y divide-border/60 max-h-48 overflow-y-auto pr-1">
            {queuedFiles.map((file, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-primary" />
                  <div className="truncate">
                    <p className="font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => removeQueuedFile(idx)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  disabled={isUploading}
                  aria-label="Remove file"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <Button
              size="sm"
              onClick={handleStartUpload}
              isLoading={isUploading}
              className="gap-2 text-xs"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span>Ingest &amp; Index {queuedFiles.length} Document{queuedFiles.length === 1 ? '' : 's'}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
