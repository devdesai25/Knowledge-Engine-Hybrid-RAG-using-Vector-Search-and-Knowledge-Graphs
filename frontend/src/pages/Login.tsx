import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { storage } from '@/lib/storage';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    try {
      const { access_token } = await apiClient<{ access_token: string }>('/api/login', {
        method: 'POST', requiresAuth: false,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          username: String(fields.get('username')).trim(), password: String(fields.get('password')),
        }),
      });
      if (!access_token) throw new Error('Missing sign-in token.');
      storage.setToken(access_token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setPending(false);
    }
  }

  return <main className="min-h-screen grid place-items-center bg-bg px-4">
    <form onSubmit={signIn} className="w-full max-w-sm rounded-card border border-border bg-surface p-6 space-y-4">
      <h1 className="font-serif text-2xl">Sign in to Knowledge Engine</h1>
      {params.has('expired') && <p>Your session expired. Please sign in again.</p>}
      <label className="block">Email<Input name="username" type="email" autoComplete="username" required /></label>
      <label className="block">Password<Input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</Button>
    </form>
  </main>;
}
