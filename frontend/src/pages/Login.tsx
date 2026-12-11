import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiClient, ApiError } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authPath, workspacePath } from '@/lib/authRoutes';
import { storage } from '@/lib/storage';

interface TokenResponse {
  access_token: string;
  token_type: string;
}

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const destination = workspacePath(params.get('next'));
  const expired = params.get('expired') === '1';
  const isSignup = mode === 'signup';
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email')).trim();
    const password = String(fields.get('password'));
    const controller = new AbortController();
    request.current = controller;
    setError('');
    setPending(true);

    try {
      const { access_token, token_type } = await apiClient<TokenResponse>(isSignup ? '/api/signup' : '/api/login', {
        method: 'POST',
        requiresAuth: false,
        signal: controller.signal,
        body: isSignup ? JSON.stringify({ email, password }) : new URLSearchParams({ username: email, password }),
      });
      if (controller.signal.aborted) return;
      if (!access_token || token_type?.toLowerCase() !== 'bearer') {
        setError('The server did not return a sign-in token. Please try again.');
        return;
      }
      storage.setToken(access_token);
      if (storage.getToken() !== access_token) {
        setError('Your browser could not save the session. Allow site storage and try again.');
        return;
      }
      navigate(destination ?? '/research', { replace: true });
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ApiError && err.status === 0) {
        setError(err.message);
      } else if (err instanceof ApiError && err.status >= 500) {
        setError('The account service is temporarily unavailable. Try again in a moment.');
      } else if (err instanceof ApiError && err.status === 409 && isSignup) {
        setError('An account already uses this email. Sign in or use a different email.');
      } else if (err instanceof ApiError && err.status === 401 && !isSignup) {
        setError('That email and password did not match. Check both and try again.');
      } else if (err instanceof ApiError && err.status === 422 && isSignup) {
        setError('Enter a valid email address and a password with at least 8 characters.');
      } else {
        setError(isSignup ? 'Could not create your account. Try again in a moment.' : 'Could not sign in. Try again in a moment.');
      }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-8">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline">
          <ArrowLeft aria-hidden="true" className="h-4 w-4 text-accent" />
          Knowledge Engine
        </Link>

        <form onSubmit={submit} className="rounded-card border bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl">{isSignup ? 'Create an account' : 'Sign in to Knowledge Engine'}</h1>
          {expired && !isSignup && (
            <p role="status" className="mt-4 rounded-card border bg-sunken p-3 text-sm">
              Your session expired. Sign in again to return to your workspace.
            </p>
          )}
          {destination && (!expired || isSignup) && (
            <p className="mt-3 text-sm text-muted">
              Continue to the {destination === '/documents' ? 'document repository' : 'research notebook'}.
            </p>
          )}
          <fieldset disabled={pending} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Email
              <Input className="mt-1" name="email" type="email" autoComplete="username" required />
            </label>
            <label className="block text-sm font-medium">
              Password
              <Input
                className="mt-1"
                name="password"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={isSignup ? 8 : undefined}
                aria-describedby={isSignup ? 'password-note' : undefined}
                required
              />
              {isSignup && <span id="password-note" className="mt-1 block font-normal">Use at least 8 characters.</span>}
            </label>
            {error && <p role="alert" className="rounded-card bg-source-error-fill p-3 text-sm text-source-error-text">{error}</p>}
            <Button type="submit" className="h-11 w-full bg-text text-surface hover:bg-text/90">
              {pending ? (isSignup ? 'Creating accountâ€¦' : 'Signing inâ€¦') : (isSignup ? 'Create account' : 'Sign in')}
            </Button>
          </fieldset>
          <p className="mt-5 text-sm">
            {isSignup ? 'Already have an account?' : 'New to Knowledge Engine?'}{' '}
            <Link className="font-semibold underline underline-offset-4" to={authPath(isSignup ? '/login' : '/signup', destination, expired)}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
