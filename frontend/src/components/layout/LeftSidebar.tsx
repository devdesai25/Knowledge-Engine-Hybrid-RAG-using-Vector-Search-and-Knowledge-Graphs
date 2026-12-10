import { storage } from '@/lib/storage';
import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  BookOpen,
  Plus,
  Files,
  X,
  Clock,
  Trash2,
} from 'lucide-react';

export interface HistoryItem {
  id: string;
  question: string;
  timestamp: number;
}

interface LeftSidebarProps {
  history: HistoryItem[];
  activeQuestionId: string | null;
  onSelectHistory: (item: HistoryItem) => void;
  onNewQuestion: () => void;
  onClearHistory?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  history,
  activeQuestionId,
  onSelectHistory,
  onNewQuestion,
  onClearHistory,
  isOpen,
  onClose,
}) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-border bg-sunken transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0 shadow-lg lg:shadow-none' : '-translate-x-full'
        )}
      >
        {/* Header: App Name & Mobile Close */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-btn bg-accent text-white shadow-xs">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-serif font-semibold text-sm tracking-tight text-text">
                Knowledge Engine
              </h1>
              <p className="text-[10.5px] text-muted font-sans tracking-wide">
                Research Notebook
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded p-2 text-muted hover:text-text lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action: New Question Button */}
        <div className="p-3 border-b border-border shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewQuestion();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-btn bg-surface hover:bg-accent-soft/40 border border-border px-3 py-2 text-xs font-semibold text-text hover:text-accent hover:border-accent transition-colors shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            <span>New question</span>
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-wider text-muted uppercase">
            <span>Past Inquiries</span>
            {history.length > 0 && onClearHistory && (
              <button
                onClick={onClearHistory}
                className="hover:text-text transition-colors"
                title="Clear history"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-muted">
              <Clock className="h-5 w-5 mx-auto mb-1.5 opacity-40" />
              <p className="text-[11px]">No questions yet.</p>
            </div>
          ) : (
            history.map((item) => {
              const isActive = activeQuestionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectHistory(item);
                    onClose();
                  }}
                  className={cn(
                    'group flex w-full flex-col items-start rounded-btn px-2.5 py-2 text-left text-xs transition-colors',
                    isActive
                      ? 'bg-accent-soft/60 text-text font-medium border border-accent/40 shadow-xs'
                      : 'text-muted hover:text-text hover:bg-surface/80 border border-transparent'
                  )}
                >
                  <span className="line-clamp-2 leading-snug text-text">
                    {item.question}
                  </span>
                  <span className="mt-1 font-mono text-[9.5px] text-muted">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Navigation: Documents Page Link */}
        <div className="p-3 border-t border-border bg-sunken shrink-0">
          <NavLink
            to="/documents"
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-btn px-3 py-2 text-xs font-medium transition-colors border',
                isActive
                  ? 'bg-surface text-accent font-semibold border-border shadow-xs'
                  : 'text-muted hover:text-text hover:bg-surface/60 border-transparent'
              )
            }
          >
            <Files className="h-4 w-4 text-accent" />
            <span>Documents</span>
          </NavLink>
          <button className="px-3 py-2 text-xs" onClick={() => {
            storage.clearAuth();
            window.location.replace('/login');
          }}>Sign out</button>
        </div>
      </aside>
    </>
  );
};
