import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Login } from '@/pages/Login';
import { apiClient } from '@/api/client';
import { storage } from '@/lib/storage';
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

function SessionGuard() {
  const token = storage.getToken();
  const identity = useQuery({
    queryKey: ['identity', token],
    queryFn: ({ signal }) => apiClient<{ id: string }>('/api/me', { signal }),
    enabled: Boolean(token), retry: false, gcTime: 0,
  });
  React.useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key === 'ke_auth_token') window.location.reload();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  if (!token) return <Navigate to="/login" replace />;
  if (identity.isError) return <main role="alert">{identity.error.message} <button onClick={() => identity.refetch()}>Retry</button></main>;
  if (!identity.data) return <main>Checking session…</main>;
  return <Outlet context={identity.data} />;
}

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<SessionGuard />}>
            <Route path="/" element={<ResearchNotebook />} />
            <Route path="/research" element={<ResearchNotebook />} />
            <Route path="/chat" element={<Navigate to="/" replace />} />
            <Route path="/documents" element={<DocumentsView />} />
          </Route>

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
