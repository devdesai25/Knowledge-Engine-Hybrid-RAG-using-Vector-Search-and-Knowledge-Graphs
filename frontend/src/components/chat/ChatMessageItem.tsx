import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage, Citation } from '@/types';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  User as UserIcon,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  FileText,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessageItemProps {
  message: ChatMessage;
  onSelectCitation: (citation: Citation) => void;
  onRetry?: () => void;
  activeCitation?: Citation | null;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onSelectCitation,
  onRetry,
  activeCitation,
}) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className={cn(
        'group flex w-full gap-3 py-4 transition-colors',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20 shadow-xs">
          <Sparkles className="h-4 w-4" />
        </div>
      )}

      {/* Message Content Container */}
      <div
        className={cn(
          'flex flex-col space-y-2',
          isUser ? 'max-w-[85%] sm:max-w-[75%] items-end' : 'w-full max-w-[90%] sm:max-w-[85%] items-start'
        )}
      >
        {/* Author & Timestamp meta */}
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground px-1">
          <span className="font-semibold text-foreground/80">
            {isUser ? 'You' : 'Knowledge Engine'}
          </span>
          {!isUser && (
            <Badge
              variant="outline"
              className="text-[10px] h-4 px-1.5 py-0 font-normal bg-muted/60 text-muted-foreground border-border/80 flex items-center gap-1"
            >
              <Layers className="h-2.5 w-2.5 text-primary" />
              Hybrid RAG
            </Badge>
          )}
          <span>&bull;</span>
          <span>{formatTime(message.timestamp)}</span>
        </div>

        {/* Bubble / Card */}
        <div
          className={cn(
            'relative rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs',
            isUser
              ? 'bg-primary text-primary-foreground rounded-tr-xs'
              : 'border border-border bg-card text-card-foreground rounded-tl-xs'
          )}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="space-y-3">
              {/* Error banner if message failed */}
              {message.error && (
                <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-2.5 text-xs text-destructive border border-destructive/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{message.error}</span>
                  {onRetry && (
                    <button
                      onClick={onRetry}
                      className="ml-auto inline-flex items-center gap-1 font-semibold hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" /> Retry
                    </button>
                  )}
                </div>
              )}

              {/* Streaming placeholder state */}
              {message.isStreaming && !message.content && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                  <span className="inline-block h-2 w-2 animate-ping rounded-full bg-primary" />
                  <span>Synthesizing answer from dense vector &amp; knowledge graph sources...</span>
                </div>
              )}

              {/* Markdown Rendered Content */}
              {message.content && (
                <div className="chat-markdown prose-neutral dark:prose-invert text-sm break-words">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <p className="mb-2.5 last:mb-0 leading-relaxed">{children}</p>,
                      h1: ({ children }) => (
                        <h1 className="text-base font-bold mt-3 mb-2 text-foreground">{children}</h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-sm font-bold mt-2.5 mb-1.5 text-foreground">{children}</h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-xs font-semibold uppercase tracking-wide mt-2 mb-1 text-foreground/90">
                          {children}
                        </h3>
                      ),
                      ul: ({ children }) => (
                        <ul className="list-disc pl-5 mb-2.5 space-y-1 text-foreground/90">{children}</ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="list-decimal pl-5 mb-2.5 space-y-1 text-foreground/90">{children}</ol>
                      ),
                      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-2 border-primary/60 pl-3 my-2 text-muted-foreground italic text-xs">
                          {children}
                        </blockquote>
                      ),
                      code: ({ className, children, ...props }) => {
                        const isInline = !className && typeof children === 'string' && !children.includes('\n');
                        if (isInline) {
                          return (
                            <code
                              className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground font-semibold"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        }
                        return (
                          <pre className="my-2.5 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100 font-mono dark:bg-zinc-900 border border-zinc-800">
                            <code>{children}</code>
                          </pre>
                        );
                      },
                      table: ({ children }) => (
                        <div className="my-2.5 overflow-x-auto rounded-md border border-border">
                          <table className="w-full text-xs text-left">{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => <thead className="bg-muted text-foreground/80 font-semibold">{children}</thead>,
                      th: ({ children }) => <th className="px-3 py-1.5 border-b border-border">{children}</th>,
                      td: ({ children }) => <td className="px-3 py-1.5 border-b border-border/50">{children}</td>,
                      strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              )}

              {/* Streaming Cursor */}
              {message.isStreaming && message.content && (
                <span className="inline-block h-3.5 w-1.5 ml-1 animate-pulse rounded-sm bg-primary align-middle" />
              )}

              {/* Citations Chips Strip */}
              {message.citations && message.citations.length > 0 && (
                <div className="pt-2 border-t border-border/60">
                  <div className="flex items-center gap-1.5 mb-1.5 text-[11px] font-semibold text-muted-foreground">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                    <span>Verified Source Citations ({message.citations.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {message.citations.map((citation, idx) => {
                      const isSelected = activeCitation?.document_id === citation.document_id;
                      return (
                        <button
                          key={`${citation.document_id}-${idx}`}
                          onClick={() => onSelectCitation(citation)}
                          className={cn(
                            'group/btn inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition-all',
                            isSelected
                              ? 'border-primary bg-primary/10 text-primary font-semibold ring-1 ring-primary/30'
                              : 'border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground'
                          )}
                          title={`Click to inspect excerpt from ${citation.filename}`}
                        >
                          <FileText className="h-3 w-3 text-primary/80" />
                          <span className="max-w-[130px] truncate">{citation.filename}</span>
                          {citation.page_no && (
                            <span className="rounded bg-background/80 px-1 py-0.2 font-mono text-[10px] text-muted-foreground border border-border/50">
                              p.{citation.page_no}
                            </span>
                          )}
                          {citation.score !== undefined && (
                            <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                              {Math.round(citation.score * 100)}%
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Message Utilities Footer (Assistant Only) */}
        {!isUser && !message.isStreaming && message.content && (
          <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground transition-colors"
              title="Copy message to clipboard"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>

            {onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground transition-colors"
                title="Regenerate this response"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="text-[11px]">Regenerate</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-muted text-foreground border border-border">
          <UserIcon className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};
