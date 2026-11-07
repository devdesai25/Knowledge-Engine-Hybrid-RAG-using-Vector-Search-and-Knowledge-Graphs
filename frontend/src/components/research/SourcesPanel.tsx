import React, { useState } from 'react';
import { SourceItem, GraphData } from '@/lib/api';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { KnowledgeGraphView } from './KnowledgeGraphView';
import { cn } from '@/lib/utils';
import {
  FileText,
  Network,
  ChevronDown,
  ChevronUp,
  X,
  PanelRightOpen,
  Layers,
} from 'lucide-react';

interface SourcesPanelProps {
  sources: SourceItem[];
  graph?: GraphData;
  activeSourceId: string | null;
  onSelectSource: (sourceId: string | null) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  isMobile?: boolean;
}

export const SourcesPanel: React.FC<SourcesPanelProps> = ({
  sources,
  graph,
  activeSourceId,
  onSelectSource,
  isOpen,
  onToggleOpen,
  isMobile = false,
}) => {
  const [activeTab, setActiveTab] = useState<'sources' | 'graph'>('sources');
  const [expandedSnippets, setExpandedSnippets] = useState<Record<string, boolean>>({});

  const toggleSnippet = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedSnippets((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const hasSources = sources && sources.length > 0;
  const hasGraph = graph && graph.nodes && graph.nodes.length > 0;

  // Panel content inside tabs
  const renderContent = () => (
    <div className="flex flex-col h-full overflow-hidden bg-sunken/40">
      {/* Tab Navigation & Close */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-sunken/80 shrink-0">
        <div className="flex items-center gap-1 bg-surface p-0.5 rounded-btn border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('sources')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-btn text-xs font-medium transition-colors',
              activeTab === 'sources'
                ? 'bg-accent text-white shadow-xs font-semibold'
                : 'text-muted hover:text-text'
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Passages ({sources.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('graph')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-btn text-xs font-medium transition-colors',
              activeTab === 'graph'
                ? 'bg-accent text-white shadow-xs font-semibold'
                : 'text-muted hover:text-text'
            )}
          >
            <Network className="h-3.5 w-3.5" />
            <span>Graph {hasGraph ? `(${graph.nodes.length})` : ''}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          className="p-1 rounded-btn text-muted hover:text-text hover:bg-surface border border-transparent hover:border-border transition-colors"
          title="Close panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeTab === 'sources' ? (
          // Sources / Passages List
          !hasSources ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted text-xs min-h-[220px]">
              <FileText className="h-7 w-7 mb-2 opacity-40 text-muted" />
              <p className="font-serif text-sm text-text">No Passages Retrieved</p>
              <p className="mt-1 text-[11px] text-muted max-w-xs">
                Enter a question to inspect retrieved source excerpts across vector, keyword, and graph indexes.
              </p>
            </div>
          ) : (
            sources.map((src, idx) => {
              const isSelected = activeSourceId === src.id;
              const isExpanded = !!expandedSnippets[src.id];
              const footnoteNumber = idx + 1;

              return (
                <div
                  key={src.id}
                  id={`source-card-${src.id}`}
                  onClick={() => onSelectSource(isSelected ? null : src.id)}
                  className={cn(
                    'group cursor-pointer rounded-card border p-3.5 transition-all duration-150 text-xs bg-surface',
                    isSelected
                      ? 'border-accent bg-accent-soft/40 ring-1 ring-accent shadow-xs'
                      : 'border-border hover:border-border/80 hover:bg-surface/80'
                  )}
                >
                  {/* Card Header: Footnote number, Source Type Badge, and Score */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-accent">
                        [{footnoteNumber}]
                      </span>
                      <SourceBadge type={src.type} size="sm" />
                    </div>

                    <div className="flex items-center gap-1 font-mono text-[11px] text-muted">
                      <span>Score:</span>
                      <span className="font-semibold text-text">
                        {typeof src.score === 'number' ? src.score.toFixed(2) : src.score}
                      </span>
                    </div>
                  </div>

                  {/* Document Name & Page */}
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <span className="font-medium text-text truncate max-w-[210px]" title={src.doc_name}>
                      {src.doc_name}
                    </span>
                    {src.page && (
                      <span className="font-mono text-[10px] text-muted shrink-0 bg-sunken px-1.5 py-0.5 rounded border border-border/60">
                        {src.page}
                      </span>
                    )}
                  </div>

                  {/* Snippet Block */}
                  <div className="relative rounded bg-sunken/60 p-2.5 border border-border/60 text-[11.5px] leading-relaxed text-text font-sans">
                    <p className={cn(!isExpanded && 'line-clamp-3')}>
                      "{src.snippet}"
                    </p>

                    {src.snippet.length > 140 && (
                      <button
                        type="button"
                        onClick={(e) => toggleSnippet(src.id, e)}
                        className="mt-1.5 inline-flex items-center gap-0.5 font-medium text-[10.5px] text-accent hover:underline"
                      >
                        {isExpanded ? (
                          <>
                            <span>Show less</span>
                            <ChevronUp className="h-3 w-3" />
                          </>
                        ) : (
                          <>
                            <span>Expand passage</span>
                            <ChevronDown className="h-3 w-3" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )
        ) : (
          // Graph Tab View
          <KnowledgeGraphView
            graph={graph}
            onSelectNode={(_node) => {}}
          />
        )}
      </div>
    </div>
  );

  // Desktop/Tablet side panel
  if (!isMobile) {
    if (!isOpen) {
      return (
        <button
          type="button"
          onClick={onToggleOpen}
          className="hidden md:flex flex-col items-center justify-start py-4 px-2 border-l border-border bg-sunken/40 hover:bg-sunken text-muted hover:text-text transition-colors h-full shrink-0"
          title="Open sources panel"
        >
          <PanelRightOpen className="h-4 w-4 mb-2 text-accent" />
          <span className="[writing-mode:vertical-lr] rotate-180 text-xs font-serif font-medium tracking-wide">
            Sources &amp; Graph ({sources.length})
          </span>
        </button>
      );
    }

    return (
      <aside className="hidden md:flex flex-col w-80 lg:w-96 border-l border-border h-full shrink-0 fade-transition">
        {renderContent()}
      </aside>
    );
  }

  // Mobile Bottom Sheet
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-xs md:hidden">
      <div
        className="fixed inset-0"
        onClick={onToggleOpen}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-h-[80vh] flex flex-col rounded-t-2xl border-t border-border bg-surface shadow-lg overflow-hidden animate-in slide-in-from-bottom duration-200">
        {/* Drag handle */}
        <div className="flex justify-center py-2 bg-sunken">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>
        <div className="flex-1 overflow-hidden h-[65vh]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
