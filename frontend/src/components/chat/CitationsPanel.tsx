import React from 'react';
import { Citation } from '@/types';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  X,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Hash,
  Compass,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CitationsPanelProps {
  citations: Citation[];
  activeCitation: Citation | null;
  onSelectCitation: (citation: Citation) => void;
  onClose: () => void;
  isOpen: boolean;
}

export const CitationsPanel: React.FC<CitationsPanelProps> = ({
  citations,
  activeCitation,
  onSelectCitation,
  onClose,
  isOpen,
}) => {
  if (!isOpen) return null;

  return (
    <aside
      className={cn(
        'flex flex-col border-l border-border bg-card/95 backdrop-blur w-full sm:w-80 md:w-96 transition-all duration-200 h-full shrink-0 z-20'
      )}
    >
      {/* Panel Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Source Citations</h3>
            <p className="text-[10px] text-muted-foreground font-mono">
              {citations.length} retrieved reference{citations.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close citations panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Citations List & Detail View */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {citations.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-12 text-muted-foreground">
            <Compass className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-xs">No citations available for this message.</p>
          </div>
        ) : (
          citations.map((citation, idx) => {
            const isSelected = activeCitation?.document_id === citation.document_id;

            return (
              <div
                key={`${citation.document_id}-${idx}`}
                onClick={() => onSelectCitation(citation)}
                className={cn(
                  'cursor-pointer rounded-xl border p-3.5 transition-all text-xs space-y-2.5',
                  isSelected
                    ? 'border-primary/80 bg-primary/5 shadow-xs ring-1 ring-primary/40'
                    : 'border-border bg-card hover:border-border/80 hover:bg-muted/40'
                )}
              >
                {/* Header: Filename & Page */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 shrink-0 text-primary" />
                    <span className="font-semibold text-foreground truncate" title={citation.filename}>
                      {citation.filename}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {citation.page_no && (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono">
                        Page {citation.page_no}
                      </Badge>
                    )}
                    {citation.score !== undefined && (
                      <Badge variant="success" className="text-[10px] py-0 px-1.5 font-mono font-semibold">
                        {Math.round(citation.score * 100)}%
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Section / Heading Hierarchy */}
                {citation.headings && citation.headings.length > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/60 px-2 py-1 rounded">
                    <Hash className="h-3 w-3 shrink-0 text-primary/70" />
                    <div className="flex items-center gap-1 truncate">
                      {citation.headings.map((h, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <ChevronRight className="h-2.5 w-2.5 shrink-0 opacity-40" />}
                          <span className="truncate">{h}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                {/* Text Excerpt Block */}
                <div className="rounded-lg bg-muted/40 p-2.5 border border-border/60 text-muted-foreground leading-relaxed font-sans text-[11px] selection:bg-primary/20">
                  <p className="line-clamp-6 text-foreground/90 italic">
                    "{citation.text}"
                  </p>
                </div>

                {/* Footer metadata */}
                <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground">
                  <span className="font-mono">Doc ID: {citation.document_id.slice(0, 10)}...</span>
                  <span className="inline-flex items-center gap-1 text-primary hover:underline">
                    <span>Inspect chunk</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
