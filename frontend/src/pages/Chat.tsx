import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/api';
import { ChatMessage, Citation } from '@/types';
import { ChatMessageItem } from '@/components/chat/ChatMessageItem';
import { CitationsPanel } from '@/components/chat/CitationsPanel';
import { ChatSuggestions } from '@/components/chat/ChatSuggestions';
import { Button } from '@/components/ui/button';
import {
  Send,
  Square,
  RotateCcw,
  BookOpen,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';

export const Chat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [isCitationsPanelOpen, setIsCitationsPanelOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll helper
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  // Handle scroll detection
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollBottom(!isAtBottom && messages.length > 0);
  };

  // Scroll to bottom when new messages arrive or while streaming
  useEffect(() => {
    if (!showScrollBottom) {
      scrollToBottom();
    }
  }, [messages, isStreaming, showScrollBottom, scrollToBottom]);

  // Adjust textarea height dynamically
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    adjustTextareaHeight();
  };

  // Submit query
  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText ?? inputValue).trim();
    if (!textToSend || isStreaming) return;

    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const userMessageId = `msg-user-${Date.now()}`;
    const assistantMessageId = `msg-asst-${Date.now() + 1}`;

    const userMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
    };

    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now() + 1,
      isStreaming: true,
      citations: [],
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await api.chat.streamChat(
        textToSend,
        // On Token
        (token: string) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: msg.content + token }
                : msg
            )
          );
        },
        // On Sources
        (sources: Citation[]) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, citations: sources }
                : msg
            )
          );
          if (sources.length > 0) {
            setActiveCitation(sources[0]);
            setIsCitationsPanelOpen(true);
          }
        },
        // On Done
        () => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, isStreaming: false }
                : msg
            )
          );
          setIsStreaming(false);
          abortControllerRef.current = null;
        },
        // On Error
        (err: Error) => {
          if (err.name === 'AbortError') {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, isStreaming: false }
                  : msg
              )
            );
          } else {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? {
                      ...msg,
                      isStreaming: false,
                      error: err.message || 'Failed to complete retrieval answer.',
                    }
                  : msg
              )
            );
            toast.error(err.message || 'Error communicating with Knowledge Engine.');
          }
          setIsStreaming(false);
          abortControllerRef.current = null;
        },
        controller.signal
      );
    } catch (err: unknown) {
      const error = err as Error;
      if (error.name !== 'AbortError') {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  isStreaming: false,
                  error: error.message || 'Stream connection error.',
                }
              : msg
          )
        );
        toast.error(error.message || 'Failed to stream answer.');
      }
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
      setMessages((prev) =>
        prev.map((msg) => (msg.isStreaming ? { ...msg, isStreaming: false } : msg))
      );
      toast.info('Answer generation stopped.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectCitation = (citation: Citation) => {
    setActiveCitation(citation);
    setIsCitationsPanelOpen(true);
  };

  const handleClearHistory = () => {
    if (isStreaming) handleStop();
    setMessages([]);
    setActiveCitation(null);
    setIsCitationsPanelOpen(false);
    toast.success('Chat history cleared.');
  };

  const handleRetry = (msgIndex: number) => {
    // Look for previous user query
    for (let i = msgIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        const query = messages[i].content;
        handleSend(query);
        break;
      }
    }
  };

  // Collect all citations across current assistant messages
  const allCurrentCitations = messages
    .filter((m) => m.role === 'assistant' && m.citations && m.citations.length > 0)
    .flatMap((m) => m.citations || []);

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* Main Chat Conversation Column */}
      <div className="flex flex-1 flex-col h-full min-w-0 overflow-hidden relative">
        {/* Top Control Bar */}
        <div className="flex h-12 items-center justify-between border-b border-border bg-card/60 px-4 shrink-0 backdrop-blur">
          <div className="flex items-center gap-2 text-xs">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-foreground">
              {user?.tenant.name || 'Tenant Workspace'}
            </span>
            <span className="hidden sm:inline-block text-muted-foreground font-mono">
              &bull; Hybrid RAG (Qdrant Vector + BM25 + Neo4j KG)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {allCurrentCitations.length > 0 && (
              <Button
                variant={isCitationsPanelOpen ? 'secondary' : 'outline'}
                size="sm"
                className="h-7 text-xs gap-1.5"
                onClick={() => setIsCitationsPanelOpen(!isCitationsPanelOpen)}
                title="Toggle citations side inspector"
              >
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                <span>Citations ({allCurrentCitations.length})</span>
              </Button>
            )}

            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground hover:text-foreground"
                onClick={handleClearHistory}
                title="Clear conversation"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            )}
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 lg:px-8 space-y-2"
        >
          {messages.length === 0 ? (
            <ChatSuggestions onSelectPrompt={(p) => handleSend(p)} />
          ) : (
            <div className="max-w-3xl mx-auto divide-y divide-border/40">
              {messages.map((message, index) => (
                <ChatMessageItem
                  key={message.id}
                  message={message}
                  onSelectCitation={handleSelectCitation}
                  onRetry={() => handleRetry(index)}
                  activeCitation={activeCitation}
                />
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Scroll-to-bottom floating button */}
        {showScrollBottom && (
          <button
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-24 right-8 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card shadow-md text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            aria-label="Scroll to bottom"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}

        {/* Pinned Input Bar */}
        <div className="shrink-0 border-t border-border bg-background/95 backdrop-blur p-4">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative flex items-end rounded-xl border border-border bg-card shadow-xs focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40 transition-all">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={`Ask a question across ${user?.tenant.name || 'enterprise'} documents...`}
                rows={1}
                className="w-full resize-none bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none max-h-40 min-h-[44px]"
              />

              <div className="flex items-center pb-2 pr-2 gap-1.5 shrink-0">
                {isStreaming ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    className="h-8 px-2.5 rounded-lg text-xs gap-1"
                    onClick={handleStop}
                    title="Stop generation"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span className="hidden sm:inline">Stop</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 w-8 p-0 rounded-lg shrink-0"
                    disabled={!inputValue.trim()}
                    onClick={() => handleSend()}
                    title="Send query (Enter)"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground px-1">
              <span className="flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-primary/70" />
                DeepSeek R1 + Neo4j Graph + Qdrant
              </span>
              <span className="hidden sm:inline">
                Press <kbd className="rounded border border-border px-1 font-mono text-[10px]">Enter</kbd> to send, <kbd className="rounded border border-border px-1 font-mono text-[10px]">Shift+Enter</kbd> for new line
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Citations Inspector Panel */}
      <CitationsPanel
        citations={allCurrentCitations}
        activeCitation={activeCitation}
        onSelectCitation={(c) => setActiveCitation(c)}
        onClose={() => setIsCitationsPanelOpen(false)}
        isOpen={isCitationsPanelOpen}
      />
    </div>
  );
};
