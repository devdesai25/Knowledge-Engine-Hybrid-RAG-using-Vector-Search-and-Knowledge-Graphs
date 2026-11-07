import React from 'react';
import { Sparkles, ArrowRight, Network, Layers, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface ChatSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
}

export const ChatSuggestions: React.FC<ChatSuggestionsProps> = ({ onSelectPrompt }) => {
  const { user } = useAuth();
  const isGlobex = user?.tenant.id === 'tenant-globex' || user?.email.includes('globex');

  const suggestions = isGlobex
    ? [
        {
          title: 'Supply Chain Strategy',
          query: 'What is Globex Corporation’s distribution strategy across regional fulfillment hubs?',
          icon: Network,
          tag: 'Multi-Hop KG',
        },
        {
          title: 'Warehouse Automation',
          query: 'What percentage of pallet transport is handled by automated AGVs in primary facilities?',
          icon: Layers,
          tag: 'Dense Vector',
        },
        {
          title: 'Customs & Compliance',
          query: 'What are the cross-border customs compliance and export declaration requirements?',
          icon: ShieldCheck,
          tag: 'Hybrid FTS',
        },
      ]
    : [
        {
          title: 'Enterprise SLA & Uptime',
          query: 'What uptime guarantees and failover latencies does Acme commit to in our SLA?',
          icon: ShieldCheck,
          tag: 'Hybrid RAG',
        },
        {
          title: 'Cloud Security Whitepaper',
          query: 'How are tenant knowledge stores and vector indexes encrypted and isolated?',
          icon: Layers,
          tag: 'Dense Vector',
        },
        {
          title: 'Hybrid Search Architecture',
          query: 'How does the hybrid search pipeline combine semantic embeddings with BM25 lexical search?',
          icon: Network,
          tag: 'Multi-Hop KG',
        },
      ];

  return (
    <div className="flex flex-col items-center justify-center max-w-2xl mx-auto py-8 sm:py-12 px-4 text-center">
      {/* Brand Icon & Welcome */}
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-xs">
        <Sparkles className="h-6 w-6" />
      </div>

      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
        How can I help you today?
      </h2>

      <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-md">
        Ask questions across your enterprise documents. Answers are verified using{' '}
        <span className="font-semibold text-foreground">Hybrid Vector Search</span>,{' '}
        <span className="font-semibold text-foreground">BM25</span>, and{' '}
        <span className="font-semibold text-foreground">Knowledge Graphs</span>.
      </p>

      {/* Tenant Context Pill */}
      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/60 px-3 py-1 text-xs text-muted-foreground">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Connected to </span>
        <strong className="text-foreground">{user?.tenant.name || 'Your Organization'}</strong>
        <span> knowledge store</span>
      </div>

      {/* Suggested Prompt Cards */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
        {suggestions.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectPrompt(item.query)}
              className="group relative flex flex-col justify-between rounded-xl border border-border/80 bg-card p-4 transition-all duration-200 hover:border-primary/50 hover:bg-muted/40 hover:shadow-xs active:scale-[0.99]"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {item.tag}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                  {item.title}
                </h4>
                <p className="text-[11px] text-muted-foreground line-clamp-3 leading-snug">
                  {item.query}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Ask this</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
