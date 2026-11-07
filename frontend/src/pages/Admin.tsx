import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/api';
import { AdminUser, Role } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ShieldCheck,
  UserPlus,
  Building2,
  Mail,
  Calendar,
  Lock,
  Activity,
  RotateCcw,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const tenantId = user?.tenant.id || 'default';

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('member');

  // Fetch users for current tenant
  const {
    data: users = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<AdminUser[]>({
    queryKey: ['admin-users', tenantId],
    queryFn: () => api.admin.getUsers(),
  });

  // Invite user mutation
  const inviteMutation = useMutation({
    mutationFn: ({ email, role }: { email: string; role: Role }) =>
      api.admin.inviteUser(email, role),
    onSuccess: (newUser) => {
      queryClient.setQueryData<AdminUser[]>(['admin-users', tenantId], (old) =>
        old ? [...old, newUser] : [newUser]
      );
      toast.success(`Invitation sent to ${newUser.email}!`);
      setIsInviteOpen(false);
      setInviteEmail('');
      setInviteRole('member');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to send invite.');
    },
  });

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    inviteMutation.mutate({ email: cleanEmail, role: inviteRole });
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Tenant Administration
            </h1>
            <Badge variant="warning" className="gap-1 text-[10px] uppercase font-bold py-0.5">
              <ShieldCheck className="h-3 w-3" />
              Admin Mode
            </Badge>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Manage organization team roster, RBAC privileges, and enterprise pipeline telemetry for{' '}
            <strong className="text-foreground">{user?.tenant.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="text-xs gap-1.5"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setIsInviteOpen(true)}
            className="text-xs gap-1.5"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite Member</span>
          </Button>
        </div>
      </div>

      {/* Tenant Health & Architecture Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Tenant Organization</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-lg font-bold text-foreground truncate">
            {user?.tenant.name}
          </p>
          <p className="mt-1 text-[10px] font-mono text-muted-foreground truncate">
            Tenant ID: {tenantId}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Pipeline Connectivity</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-sm font-bold text-foreground">Neo4j + Qdrant Active</p>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Multi-Hop subgraphs &amp; RRF K=60 Fusion
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Data Isolation Protocol</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Lock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-sm font-bold text-foreground">
            Tenant-Isolated Embeddings
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Strict payload filtering on <code>meta.user_id</code>
          </p>
        </div>
      </div>

      {/* Team Roster Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-foreground">
              Organization Team Members
            </h2>
            <p className="text-xs text-muted-foreground">
              Users granted access to query or administer this tenant knowledge engine.
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {users.length} members
          </Badge>
        </div>

        {/* Members Table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Joined</th>
                  <th className="px-4 py-3 hidden md:table-cell">User Identifier</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-7 w-7 rounded-full" />
                          <Skeleton className="h-4 w-36" />
                        </div>
                      </td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-4 py-3 hidden sm:table-cell"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-4 w-32" /></td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted-foreground">
                      No members found for this tenant.
                    </td>
                  </tr>
                ) : (
                  users.map((member) => (
                    <tr key={member.id} className="hover:bg-muted/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs uppercase">
                            {member.email.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{member.email}</p>
                            {member.id === user?.id && (
                              <span className="text-[10px] text-primary font-medium">
                                (You)
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          variant={member.role === 'admin' ? 'warning' : 'info'}
                          className="text-[10px] uppercase font-bold py-0 px-2"
                        >
                          {member.role}
                        </Badge>
                      </td>

                      <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground font-mono text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 opacity-60" />
                          <span>{formatDate(member.created_at)}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground font-mono text-[10px]">
                        {member.id}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Invite Member Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Invite Team Member</h3>
                  <p className="text-xs text-muted-foreground">
                    Grant access to {user?.tenant.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInviteOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@company.com"
                    required
                    className="pl-9 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Assigned Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setInviteRole('member')}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-all ${
                      inviteRole === 'member'
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/40'
                        : 'border-border hover:bg-muted/40'
                    }`}
                  >
                    <span className="text-xs font-semibold text-foreground">Member</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">
                      Read-only document access &amp; Q&amp;A chat queries.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInviteRole('admin')}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-all ${
                      inviteRole === 'admin'
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/40'
                        : 'border-border hover:bg-muted/40'
                    }`}
                  >
                    <span className="text-xs font-semibold text-foreground">Admin</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">
                      Ingest/delete documents &amp; manage team members.
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setIsInviteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs"
                  isLoading={inviteMutation.isPending}
                >
                  Send Invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
