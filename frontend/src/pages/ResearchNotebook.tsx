import React, { useState, useEffect } from 'react';
import { api, QueryResponse } from '@/lib/api';
import { LeftSidebar, HistoryItem } from '@/components/layout/LeftSidebar';
import { QuestionAnswerView } from '@/components/research/QuestionAnswerView';
import { SourcesPanel } from '@/components/research/SourcesPanel';
import { Menu, BookOpen, Layers } from 'lucide-react';
import { toast } from 'sonner';

export const ResearchNotebook: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('rag_notebook_history');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 'hist-1',
        question: 'How does the hybrid pipeline fuse BM25 keyword tokens with dense vector embeddings?',
        timestamp: Date.now() - 1000 * 60 * 30,
      },
    ];
  });

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>('hist-1');
  const [currentQuestion, setCurrentQuestion] = useState<string>(
    'How does the hybrid pipeline fuse BM25 keyword tokens with dense vector embeddings?'
  );
  const [response, setResponse] = useState<QueryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sources & Graph panel state
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [isSourcesPanelOpen, setIsSourcesPanelOpen] = useState(true);
  const [isMobileSourcesOpen, setIsMobileSourcesOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Save history
  useEffect(() => {
    try {
      localStorage.setItem('rag_notebook_history', JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Load initial question on first mount
  useEffect(() => {
    if (currentQuestion && !response && !isLoading) {
      handleQuery(currentQuestion);
    }
  }, []);

  const handleQuery = async (questionText: string) => {
    const q = questionText.trim();
    if (!q) return;

    setIsLoading(true);
    setError(null);
    setActiveSourceId(null);
    setCurrentQuestion(q);

    // Save to history if unique
    const newId = `q-${Date.now()}`;
    setActiveQuestionId(newId);
    setHistory((prev) => [
      { id: newId, question: q, timestamp: Date.now() },
      ...prev.filter((item) => item.question.toLowerCase() !== q.toLowerCase()),
    ]);

    try {
      const res = await api.query(q);
      setResponse(res);
      // Auto-open sources on desktop if sources exist
      if (res.sources && res.sources.length > 0) {
        setIsSourcesPanelOpen(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to retrieve answer from Knowledge Engine.';
      setError(msg);
      toast.error('Retrieval error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setActiveQuestionId(item.id);
    handleQuery(item.question);
  };

  const handleNewQuestion = () => {
    setActiveQuestionId(null);
    setCurrentQuestion('');
    setResponse(null);
    setError(null);
    setActiveSourceId(null);
    // Focus textarea
    setTimeout(() => {
      document.getElementById('question-input')?.focus();
    }, 50);
  };

  const handleClearHistory = () => {
    setHistory([]);
    toast.success('Past inquiry history cleared.');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg text-text">
      {/* 1. Left Sidebar (Sunken background) */}
      <LeftSidebar
        history={history}
        activeQuestionId={activeQuestionId}
        onSelectHistory={handleSelectHistory}
        onNewQuestion={handleNewQuestion}
        onClearHistory={handleClearHistory}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Workspace */}
      <div className="flex flex-1 flex-col h-full min-w-0 overflow-hidden">
        {/* Mobile / Tablet Header Bar */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-surface/80 px-4 shrink-0 md:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 rounded-btn text-muted hover:text-text hover:bg-sunken"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-accent" />
              <span className="font-serif font-semibold text-sm">Research Notebook</span>
            </div>
          </div>

          {response?.sources && response.sources.length > 0 && (
            <button
              onClick={() => setIsMobileSourcesOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-btn bg-sunken border border-border px-2.5 py-1 text-xs font-mono text-text hover:bg-accent-soft"
            >
              <Layers className="h-3.5 w-3.5 text-accent" />
              <span>Sources ({response.sources.length})</span>
            </button>
          )}
        </header>

        {/* Content Area: Center Column + Right Sources Panel */}
        <div className="flex flex-1 h-full min-h-0 overflow-hidden relative">
          {/* 2. Center Column */}
          <main className="flex-1 flex flex-col h-full overflow-hidden">
            <QuestionAnswerView
              currentQuestion={currentQuestion}
              response={response}
              isLoading={isLoading}
              error={error}
              activeSourceId={activeSourceId}
              onSelectSource={setActiveSourceId}
              onSubmitQuestion={handleQuery}
              onOpenSourcesPanel={() => {
                setIsSourcesPanelOpen(true);
                setIsMobileSourcesOpen(true);
              }}
            />
          </main>

          {/* 3 & 4. Right Sources & Graph Panel (Desktop & Tablet) */}
          <SourcesPanel
            sources={response?.sources || []}
            graph={response?.graph}
            activeSourceId={activeSourceId}
            onSelectSource={setActiveSourceId}
            isOpen={isSourcesPanelOpen}
            onToggleOpen={() => setIsSourcesPanelOpen(!isSourcesPanelOpen)}
            isMobile={false}
          />

          {/* Mobile Bottom Sheet */}
          <SourcesPanel
            sources={response?.sources || []}
            graph={response?.graph}
            activeSourceId={activeSourceId}
            onSelectSource={setActiveSourceId}
            isOpen={isMobileSourcesOpen}
            onToggleOpen={() => setIsMobileSourcesOpen(false)}
            isMobile={true}
          />
        </div>
      </div>
    </div>
  );
};
