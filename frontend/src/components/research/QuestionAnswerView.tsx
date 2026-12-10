import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { QueryResponse, SourceItem } from '@/lib/api';
import { FootnoteMarker } from '@/components/ui/SourceBadge';
import {
  CornerDownLeft,
  ArrowRight,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';

interface QuestionAnswerViewProps {
  currentQuestion: string;
  response: QueryResponse | null;
  isLoading: boolean;
  error: string | null;
  activeSourceId: string | null;
  onSelectSource: (sourceId: string | null) => void;
  onCancel: () => void;
  onSubmitQuestion: (question: string) => void;
  onOpenSourcesPanel?: () => void;
}

const EXAMPLE_QUESTIONS = [
  'What are the contractual uptime guarantees and failover latencies under our Enterprise SLA?',
  'How does the hybrid pipeline fuse BM25 keyword tokens with dense vector embeddings?',
  'What multi-hop facility and AGV logistics govern our global fulfillment centers?',
];

export const QuestionAnswerView: React.FC<QuestionAnswerViewProps> = ({
  currentQuestion,
  response,
  isLoading,
  error,
  activeSourceId,
  onSelectSource,
  onCancel,
  onSubmitQuestion,
  onOpenSourcesPanel,
}) => {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = (text?: string) => {
    const q = (text ?? inputValue).trim();
    if (!q || isLoading) return;
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSubmitQuestion(q);
  };

  // Custom parser component to turn "[1]", "[2]" in text into interactive FootnoteMarker
  const renderTextWithFootnotes = (text: string, sources: SourceItem[]) => {
    // Regex splits by footnote pattern like "[1]" or "[2]"
    const parts = text.split(/(\[\d+\])/g);

    return parts.map((part, i) => {
      const match = part.match(/^\[(\d+)\]$/);
      if (match) {
        const index = parseInt(match[1], 10);
        const source = sources[index - 1];
        if (source) {
          const isSelected = activeSourceId === source.id;
          return (
            <FootnoteMarker
              key={i}
              index={index}
              type={source.type}
              isActive={isSelected}
              onClick={() => {
                onSelectSource(isSelected ? null : source.id);
                onOpenSourcesPanel?.();
                // Smooth scroll to source card in panel
                const el = document.getElementById(`source-card-${source.id}`);
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
              }}
            />
          );
        }
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 lg:px-12 max-w-4xl mx-auto w-full">
      {/* Top Question Input */}
      <div className="mb-8 rounded-card border border-border bg-surface p-3.5 shadow-xs transition-all focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
        <label htmlFor="question-input" className="sr-only">
          Ask a question
        </label>
        <textarea
          id="question-input"
          ref={textareaRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question across enterprise documents and knowledge graphs..."
          rows={2}
          className="w-full resize-none bg-transparent text-sm sm:text-base leading-relaxed text-text placeholder:text-muted focus:outline-none min-h-[48px]"
        />

        <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted">
          <span className="text-[11px] font-mono hidden sm:inline">
            Press <kbd className="rounded bg-sunken px-1 py-0.5 border border-border text-[10px]">Enter</kbd> to submit, <kbd className="rounded bg-sunken px-1 py-0.5 border border-border text-[10px]">Shift+Enter</kbd> for newline
          </span>
          {isLoading && <button type="button" onClick={onCancel} className="px-2 py-2">Cancel query</button>}
          <button
            type="button"
            disabled={!inputValue.trim() || isLoading}
            onClick={() => handleSubmit()}
            className="ml-auto inline-flex items-center gap-1.5 rounded-btn bg-accent px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Ask</span>
            <CornerDownLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="space-y-6">
        {/* Error State using rose color tokens */}
        {error && (
          <div className="rounded-card border border-[#E5BCBC] bg-[#F4D5D5] p-4 text-[#8A3030] text-xs space-y-2 fade-transition">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Retrieval Notice</span>
            </div>
            <p className="leading-relaxed">{error}</p>
            <button
              onClick={() => handleSubmit(currentQuestion)}
              className="inline-flex items-center gap-1 font-semibold underline hover:no-underline pt-1 text-[11px]"
            >
              <RotateCcw className="h-3 w-3" /> Retry question
            </button>
          </div>
        )}

        {/* Loading State: Text line skeletons, no spinning glow */}
        {isLoading && (
          <div className="space-y-4 py-2 fade-transition">
            {currentQuestion && (
              <h1 className="font-serif text-xl sm:text-2xl text-text font-semibold tracking-tight pb-2 border-b border-border">
                {currentQuestion}
              </h1>
            )}

            <div className="space-y-2.5 max-w-prose pt-2">
              <div className="h-4 bg-sunken rounded animate-pulse w-full" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[92%]" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[96%]" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[84%]" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[60%] mt-4" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[88%]" />
              <div className="h-4 bg-sunken rounded animate-pulse w-[75%]" />
            </div>

            <p className="text-[11px] font-mono text-muted pt-2">
              Retrieving candidate passages &amp; traversing knowledge graph subgraphs...
            </p>
          </div>
        )}

        {/* Document-style Answer (Not a chat bubble) */}
        {!isLoading && response && (
          <article className="space-y-5 fade-transition">
            {/* The user's question appears as a heading above its answer */}
            <header className="pb-3 border-b border-border">
              <h1 className="font-serif text-2xl sm:text-3xl text-text font-semibold tracking-tight leading-snug">
                {currentQuestion}
              </h1>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                <span className="font-mono text-[11px]">Synthesized response</span>
                <span>&bull;</span>
                <span className="font-mono text-[11px]">
                  {response.sources.length} cited source{response.sources.length === 1 ? '' : 's'}
                </span>
                {response.graph?.nodes && (
                  <>
                    <span>&bull;</span>
                    <span className="font-mono text-[11px]">
                      {response.graph.nodes.length} graph hops
                    </span>
                  </>
                )}
              </div>
            </header>

            {/* Answer Content rendered in clean editorial reading column */}
            <div className="editorial-prose [overflow-wrap:anywhere] text-sm sm:text-base">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => {
                    // Traverse string children to map footnote markers
                    return (
                      <p className="mb-4 leading-relaxed">
                        {React.Children.map(children, (child) => {
                          if (typeof child === 'string') {
                            return renderTextWithFootnotes(child, response.sources);
                          }
                          return child;
                        })}
                      </p>
                    );
                  },
                  h2: ({ children }) => <h2>{children}</h2>,
                  h3: ({ children }) => <h3>{children}</h3>,
                  ul: ({ children }) => <ul>{children}</ul>,
                  ol: ({ children }) => <ol>{children}</ol>,
                  li: ({ children }) => (
                    <li>
                      {React.Children.map(children, (child) => {
                        if (typeof child === 'string') {
                          return renderTextWithFootnotes(child, response.sources);
                        }
                        return child;
                      })}
                    </li>
                  ),
                  blockquote: ({ children }) => <blockquote>{children}</blockquote>,
                  code: ({ children }) => <code>{children}</code>,
                }}
              >
                {response.answer.trim() || 'The API returned an empty answer.'}
              </ReactMarkdown>
            </div>

            {/* No sources found state */}
            {response.sources.length === 0 && (
              <div className="mt-6 rounded-card border border-border bg-sunken/40 p-4 text-xs text-muted">
                <p className="font-serif text-text text-sm font-medium">Source details unavailable</p>
                <p className="mt-1 leading-relaxed">
                  The query API returns answer text without source excerpts or scores.
                </p>
              </div>
            )}
          </article>
        )}

        {/* Empty State: 3 Thoughtful Example Questions */}
        {!isLoading && !response && !error && (
          <div className="py-10 text-left space-y-6 fade-transition">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl text-text font-semibold">
                Research Notebook
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-muted max-w-prose leading-relaxed">
                Enter an inquiry above to explore the knowledge base. Answers are composed from multi-hop knowledge graph relationships, dense semantic vectors, and lexical keyword search.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-muted tracking-wide uppercase">
                Example Inquiries
              </span>

              <div className="grid grid-cols-1 gap-2.5 max-w-xl">
                {EXAMPLE_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSubmit(q)}
                    className="group flex items-center justify-between rounded-card border border-border bg-surface p-3.5 text-left text-xs sm:text-sm text-text transition-all duration-150 hover:border-accent hover:bg-accent-soft/30 active:scale-[0.99]"
                  >
                    <span className="leading-snug pr-4">{q}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
