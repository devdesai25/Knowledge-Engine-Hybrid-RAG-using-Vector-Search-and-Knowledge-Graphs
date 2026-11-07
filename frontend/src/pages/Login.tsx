import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { api, isMockMode, SEEDED_USERS } from '@/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUserAndToken, switchUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick dev seed switcher helper
  const handleQuickSignIn = (seedKey: string) => {
    const seeded = SEEDED_USERS[seedKey];
    if (seeded) {
      switchUser(seeded, `mock-token-${seeded.id}`);
      toast.success(`Signed in as ${seeded.email} (${seeded.tenant.name})`);
      navigate('/chat');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.auth.login({
        email: email.trim(),
        password,
      });

      setUserAndToken(response.user, response.access_token);
      toast.success(`Welcome back, ${response.user.email}!`);
      navigate('/chat');
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || 'Invalid credentials or server error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please provide an email and password.');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.auth.signup({
        email: email.trim(),
        password,
        tenant_name: tenantName.trim() || undefined,
      });

      setUserAndToken(response.user, response.access_token);
      toast.success(`Organization account created for ${response.user.tenant.name}!`);
      navigate('/chat');
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Knowledge Engine
          </h1>
          <p className="text-xs text-muted-foreground">
            Multi-Tenant Hybrid RAG &bull; Dense Vector + BM25 + Knowledge Graphs
          </p>
        </div>

        {/* Already logged in helper */}
        {user && (
          <div className="flex items-center justify-between rounded-xl border border-primary/40 bg-primary/5 p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Signed in as {user.email}</p>
                <p className="text-[10px] text-muted-foreground">Tenant: {user.tenant.name}</p>
              </div>
            </div>
            <Button
              size="sm"
              className="text-xs h-7"
              onClick={() => navigate('/chat')}
            >
              Enter App <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        )}

        {/* Auth Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
          {/* Tab Selector */}
          <div className="flex rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setActiveTab('signin')}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'signin'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('signup')}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'signup'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Sign In Form */}
          {activeTab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@acme.com"
                    required
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full text-xs font-semibold h-9"
                isLoading={isLoading}
              >
                Sign In to Workspace
              </Button>
            </form>
          ) : (
            /* Sign Up Form */
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Organization / Tenant Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    placeholder="e.g. Acme Corp or Globex"
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@company.com"
                    required
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full text-xs font-semibold h-9"
                isLoading={isLoading}
              >
                Create Tenant &amp; Start
              </Button>
            </form>
          )}

          {/* Quick Mock Switcher Section */}
          {isMockMode && (
            <div className="space-y-2.5 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Mock Mode &bull; 1-Click Fast Sign-In:
                </span>
                <Badge variant="outline" className="text-[9px] font-mono py-0">
                  DEV
                </Badge>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickSignIn('tenant-a-admin')}
                  className="flex w-full items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-3 py-2 text-left text-xs transition-colors hover:bg-muted"
                >
                  <div>
                    <p className="font-semibold text-foreground">Acme Corp &bull; Admin</p>
                    <p className="text-[10px] text-muted-foreground font-mono">admin@acme.com</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickSignIn('tenant-a-member')}
                  className="flex w-full items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-3 py-2 text-left text-xs transition-colors hover:bg-muted"
                >
                  <div>
                    <p className="font-semibold text-foreground">Acme Corp &bull; Member</p>
                    <p className="text-[10px] text-muted-foreground font-mono">member@acme.com</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickSignIn('tenant-b-member')}
                  className="flex w-full items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-3 py-2 text-left text-xs transition-colors hover:bg-muted"
                >
                  <div>
                    <p className="font-semibold text-foreground">Globex Corp &bull; Member</p>
                    <p className="text-[10px] text-muted-foreground font-mono">member@globex.com</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          Encrypted with AES-256 &bull; Strict Tenant RBAC Isolation
        </p>
      </div>
    </div>
  );
};
