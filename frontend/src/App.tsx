import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { AuthPage } from '@/pages/Login';
import { LandingPage } from '@/pages/LandingPage';
import { ResearchNotebook } from '@/pages/ResearchNotebook';
import { DocumentsView } from '@/pages/DocumentsView';
import { apiClient, ApiError } from '@/api/client';
import { authPath } from '@/lib/authRoutes';
import { storage } from '@/lib/storage';
import { Toaster } from 'sonner';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function SessionGuard() {
  const { pathname } = useLocation();
  const token = storage.getToken();
  const identity = useQuery({
    queryKey: ['identity', token],
    queryFn: ({ signal }) => apiClient<{ id: string }>('/api/me', { signal }),
    enabled: Boolean(token),
    retry: false,
    gcTime: 0,
  });
  const { refetch } = identity;

  useEffect(() => {
    if (!token || !identity.data) return;

    let expiresAt: number;
    try {
      const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp)) return;
      expiresAt = (claims.exp + 1) * 1000;
    } catch {
      return;
    }

    // The claim schedules a check. Only the server decides whether the session is valid.
    const delay = Math.min(Math.max(0, expiresAt - Date.now()), 2_147_483_647);
    const timer = window.setTimeout(() => void refetch(), delay);
    return () => window.clearTimeout(timer);
  }, [token, identity.data, refetch]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (!storage.affectsToken(event.key)) return;
      if (storage.getToken()) window.location.reload();
      else window.location.replace('/');
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  if (!token) return <Navigate to={authPath('/login', pathname)} replace />;
  if (identity.isError) return (
    <main className="mx-auto max-w-lg space-y-4 px-6 py-16">
      <h1 className="text-2xl">Couldn't verify your session</h1>
      <p role="alert">
        {identity.error instanceof ApiError && identity.error.status >= 500
          ? 'The session service is temporarily unavailable. Try again in a moment.'
          : identity.error.message}
      </p>
      <button className="rounded-btn border bg-surface px-4 py-2" disabled={identity.isFetching} onClick={() => identity.refetch()}>
        Retry
      </button>
    </main>
  );
  if (!identity.data) return <main className="p-6" role="status">Checking your sessionâ€¦</main>;
  return <Outlet context={identity.data} />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
          <Route path="/chat" element={<Navigate to="/research" replace />} />
          <Route element={<SessionGuard />}>
            <Route path="/research" element={<ResearchNotebook />} />
            <Route path="/documents" element={<DocumentsView />} />
          </Route>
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
}

export default App;
