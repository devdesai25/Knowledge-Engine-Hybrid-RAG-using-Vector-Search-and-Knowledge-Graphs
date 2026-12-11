import { ArrowRight, BookOpen, Files, Layers, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SourceBadge } from '@/components/ui/SourceBadge';

const workflow = [
  { icon: Files, title: 'Upload your documents', description: 'Bring PDFs, Word files, or notes into your document repository.' },
  { icon: Search, title: 'Ask a question', description: 'Use the notebook to summarize a document or compare details across files.' },
  { icon: Layers, title: 'Get an answer', description: 'Hybrid retrieval looks for related passages by meaning, matching keywords, and connections in a knowledge graph.' },
];

export function LandingPage() {
  return (
    <div className="min-h-[100dvh] bg-bg">
      <header className="border-b bg-surface">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-btn font-serif text-lg sm:text-xl">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-btn bg-accent-soft">
              <BookOpen aria-hidden="true" className="h-5 w-5" />
            </span>
            Knowledge Engine
          </Link>
          <nav aria-label="Account" className="flex flex-wrap items-center gap-x-2">
            <Link to="/login" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-btn px-2 text-sm font-semibold underline-offset-4 hover:underline">
              Sign in
            </Link>
            <Link to="/signup" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-btn border border-border px-3 text-sm font-semibold hover:bg-sunken">
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.12fr_1fr] lg:gap-16 lg:py-24">
          <div>
            <h1 className="max-w-2xl text-[clamp(2.75rem,7vw,5rem)] leading-[1.02] tracking-[-0.045em]">
              Ask questions across your documents
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
              Upload your files and ask questions in one research notebook. Knowledge Engine searches your documents and uses what it finds to answer you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link to="/research" className="inline-flex min-h-12 items-center gap-3 rounded-btn bg-text px-5 text-sm font-semibold text-surface hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4">
                Open notebook <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link to="/documents" className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-accent underline-offset-4">
                Document repository
              </Link>
            </div>
          </div>

          <figure className="min-w-0 rounded-card border bg-surface shadow-sm">
            <figcaption className="flex items-center gap-2 rounded-t-card border-b bg-sunken px-5 py-3 font-mono text-xs sm:px-7">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              Illustrative notebook preview
            </figcaption>
            <div className="space-y-5 p-5 sm:p-7">
              <div>
                <p className="text-sm font-semibold">Example question</p>
                <blockquote className="mt-2 border-l-2 border-accent pl-4 font-serif text-xl leading-snug sm:text-2xl">
                  How did the project timeline change between the proposal and the meeting notes?
                </blockquote>
              </div>
              <div className="border-t pt-4">
                <p className="mb-3 text-sm">Which retrieval methods could help answer this?</p>
                <div className="flex flex-wrap gap-2">
                  <SourceBadge type="vector" />
                  <SourceBadge type="keyword" />
                  <SourceBadge type="graph" />
                </div>
              </div>
            </div>
          </figure>
        </section>

        <section aria-label="How Knowledge Engine works" className="grid gap-6 border-t pb-12 pt-7 sm:grid-cols-3 sm:gap-5 sm:pb-16 lg:gap-12">
          {workflow.map(({ icon: Icon, title, description }) => (
            <div key={title}>
              <div className="flex items-center gap-2.5">
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-hover" />
                <h2 className="text-xl leading-snug">{title}</h2>
              </div>
              <p className="mt-2 max-w-sm text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
