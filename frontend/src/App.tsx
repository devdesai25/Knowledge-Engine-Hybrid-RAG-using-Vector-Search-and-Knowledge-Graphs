import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ResearchNotebook } from '@/pages/ResearchNotebook';
import { DocumentsView } from '@/pages/DocumentsView';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Main Research Notebook View (Center Column + Left Sidebar + Right Sources & Graph) */}
          <Route path="/" element={<ResearchNotebook />} />
          <Route path="/research" element={<ResearchNotebook />} />
          <Route path="/chat" element={<Navigate to="/" replace />} />

          {/* Ingested Documents Repository Page */}
          <Route path="/documents" element={<DocumentsView />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '12.5px',
          },
        }}
      />
    </QueryClientProvider>
  );
};

export default App;
