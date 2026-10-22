import { createFileRoute, Link } from "@tanstack/react-router";
import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useAdminAccess } from "@/lib/use-admin-access";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({
    meta: [
      { title: "User management — Admin — CareerPath India" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminUsersPage,
});

const PAGE_SIZE = 25;
const USER_DIRECTORY_QUERY_KEY = ["admin-user-directory"] as const;
type AdminUser =
  Database["public"]["Functions"]["admin_list_users"]["Returns"][number];

function AdminUsersPage() {
  const {
    user,
    isAdmin,
    isLoading: accessLoading,
    isError: accessError,
  } = useAdminAccess();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const deferredSearch = useDeferredValue(search.trim());

  const directory = useQuery({
    queryKey: [...USER_DIRECTORY_QUERY_KEY, deferredSearch, page],
    enabled: isAdmin,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_users", {
        _query: deferredSearch,
        _limit: PAGE_SIZE,
        _offset: page * PAGE_SIZE,
      });
      if (error) throw error;
      return (data ?? []) as AdminUser[];
    },
  });

  const changeAccess = useMutation({
    mutationFn: async (change: { userId: string; makeAdmin: boolean }) => {
      const { data, error } = await supabase.rpc("admin_set_user_admin", {
        _target_user_id: change.userId,
        _make_admin: change.makeAdmin,
      });
      if (error) throw error;
      if (!data) throw new Error("The access change was not applied.");
      return change;
    },
    onSuccess: async ({ makeAdmin }) => {
      toast.success(
        makeAdmin
          ? "Administrator access granted"
          : "Administrator access removed",
      );
      await queryClient.invalidateQueries({
        queryKey: USER_DIRECTORY_QUERY_KEY,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not update administrator access.");
    },
  });

  if (accessLoading) {
    return (
      <AccessState
        icon={<Loader2 className="size-5 animate-spin" />}
        title="Checking admin access"
        body="Opening the secure user directory…"
      />
    );
  }

  if (accessError) {
    return (
      <AccessState
        icon={<CircleAlert className="size-5" />}
        title="Admin access could not be checked"
        body="Check the Supabase connection and user_roles table, then reload."
        alert
      />
    );
  }

  if (!isAdmin) {
    return (
      <AccessState
        icon={<ShieldCheck className="size-5" />}
        title="Administrators only"
        body="This account does not have permission to view user accounts."
      />
    );
  }

  const users = directory.data ?? [];
  const totalCount = users[0]?.total_count ?? 0;
  const adminCount = users[0]?.admin_count ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const migrationMissing = isMissingUserManagementFunctions(directory.error);

  return (
    <main className="container mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <div className="mb-6">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 gap-2 text-muted-foreground"
        >
          <Link to="/admin">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Admin workspace
          </Link>
        </Button>
      </div>

      <section className="relative isolate overflow-hidden rounded-[28px] border border-border/60 bg-card shadow-soft">
        <div
          className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div className="max-w-2xl">
            <Badge className="gap-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/10">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              ACCESS CONTROL
            </Badge>
            <p className="mt-5 text-sm font-medium uppercase tracking-[0.16em] text-primary">
              CareerPath India
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              User management
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Review registered accounts and manage administrator access. Role
              changes are protected and the last administrator cannot be
              removed.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="gap-2 self-start lg:self-auto"
            onClick={() => void directory.refetch()}
            disabled={directory.isFetching}
          >
            <RefreshCw
              className={`size-4 ${directory.isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </section>

      {migrationMissing ? (
        <section
          className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6"
          role="alert"
        >
          <div className="flex gap-3">
            <CircleAlert
              className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-300"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-semibold">
                Finish setting up user management
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Run{" "}
                <code className="rounded bg-muted px-1 py-0.5">
                  supabase/migrations/20261031000000_admin_user_management.sql
                </code>{" "}
                in the Supabase SQL Editor, then refresh this page. It creates
                admin-only functions for listing users and updating admin roles.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          {directory.isError && (
            <div
              className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              {directory.error instanceof Error
                ? directory.error.message
                : "The user directory could not be loaded. Check the Supabase connection and try again."}
            </div>
          )}

          <section className="mt-6 grid gap-3 sm:grid-cols-2">
            <SummaryCard
              icon={<Users className="size-5" aria-hidden="true" />}
              label={
                deferredSearch ? "Matching accounts" : "Registered accounts"
              }
              value={
                directory.isLoading ? "…" : totalCount.toLocaleString("en-IN")
              }
            />
            <SummaryCard
              icon={<ShieldCheck className="size-5" aria-hidden="true" />}
              label={
                deferredSearch ? "Admins in results" : "Administrator accounts"
              }
              value={
                directory.isLoading ? "…" : adminCount.toLocaleString("en-IN")
              }
            />
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-soft">
            <div className="flex flex-col gap-4 border-b border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <h2 className="font-display text-xl font-semibold">Accounts</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Search by email address or user ID.
                </p>
              </div>
              <label className="relative block w-full sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  placeholder="Search users…"
                  className="pl-9"
                  aria-label="Search users by email or ID"
                />
              </label>
            </div>

            {directory.isLoading ? (
              <div
                className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-muted-foreground"
                role="status"
              >
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading accounts…
              </div>
            ) : directory.isError ? null : users.length === 0 ? (
              <div className="px-4 py-16 text-center">
                <Users
                  className="mx-auto size-8 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <p className="mt-3 font-medium">No accounts found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different email address or user ID.
                </p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-5">User</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Last sign in</TableHead>
                      <TableHead className="pr-5 text-right">Access</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((account) => (
                      <UserRow
                        key={account.user_id}
                        account={account}
                        isCurrentUser={account.user_id === user?.id}
                        isUpdating={
                          changeAccess.isPending &&
                          changeAccess.variables?.userId === account.user_id
                        }
                        onChangeAccess={(makeAdmin) =>
                          changeAccess.mutate({
                            userId: account.user_id,
                            makeAdmin,
                          })
                        }
                      />
                    ))}
                  </TableBody>
                </Table>
                <div className="flex flex-col gap-3 border-t border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-sm text-muted-foreground">
                    Page {page + 1} of {pageCount} ·{" "}
                    {totalCount.toLocaleString("en-IN")}{" "}
                    {totalCount === 1 ? "account" : "accounts"}
                  </p>
                  <div className="flex gap-2 sm:justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPage((current) => Math.max(0, current - 1))
                      }
                      disabled={page === 0 || directory.isFetching}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPage((current) =>
                          Math.min(pageCount - 1, current + 1),
                        )
                      }
                      disabled={page + 1 >= pageCount || directory.isFetching}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </section>

          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            User passwords are never displayed or changed here. Administrator
            role changes apply immediately; the last administrator and your own
            access are protected.
          </p>
        </>
      )}
    </main>
  );
}

function UserRow({
  account,
  isCurrentUser,
  isUpdating,
  onChangeAccess,
}: {
  account: AdminUser;
  isCurrentUser: boolean;
  isUpdating: boolean;
  onChangeAccess: (makeAdmin: boolean) => void;
}) {
  const subline = account.email ?? `ID ${account.user_id.slice(0, 8)}…`;

  return (
    <TableRow>
      <TableCell className="min-w-52 pl-5">
        <p
          className="max-w-64 truncate font-medium"
          title={account.email ?? undefined}
        >
          {account.email ?? "Email not available"}
        </p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {subline === account.email
            ? `ID ${account.user_id.slice(0, 8)}…`
            : subline}
        </p>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={
            account.is_verified
              ? "border-emerald-600/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              : "text-muted-foreground"
          }
        >
          {account.is_verified ? "Verified" : "Unverified"}
        </Badge>
      </TableCell>
      <TableCell className="whitespace-nowrap text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {formatDate(account.created_at)}
        </span>
      </TableCell>
      <TableCell className="whitespace-nowrap text-muted-foreground">
        {account.last_sign_in_at
          ? formatDate(account.last_sign_in_at)
          : "Never"}
      </TableCell>
      <TableCell className="min-w-44 pr-5 text-right">
        <div className="flex flex-col items-end gap-2">
          <Badge
            className={
              account.is_admin
                ? "bg-primary/10 text-primary hover:bg-primary/10"
                : "bg-muted text-muted-foreground hover:bg-muted"
            }
          >
            {account.is_admin ? "Administrator" : "Member"}
          </Badge>
          <Button
            type="button"
            size="sm"
            variant={account.is_admin ? "outline" : "secondary"}
            className="gap-1.5"
            onClick={() => onChangeAccess(!account.is_admin)}
            disabled={isCurrentUser || isUpdating}
            title={
              isCurrentUser
                ? "Your own administrator access cannot be changed here"
                : undefined
            }
          >
            {isUpdating ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : account.is_admin ? (
              <ShieldOff className="size-3.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-3.5" aria-hidden="true" />
            )}
            {account.is_admin ? "Remove admin" : "Make admin"}
          </Button>
          {isCurrentUser && (
            <span className="text-[11px] text-muted-foreground">
              Current account
            </span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <article className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
            {value}
          </p>
        </div>
        <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </span>
      </div>
    </article>
  );
}

function AccessState({
  icon,
  title,
  body,
  alert = false,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  alert?: boolean;
}) {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-16">
      <section
        className="rounded-3xl border border-border/60 bg-card p-8 text-center shadow-soft sm:p-12"
        role={alert ? "alert" : undefined}
      >
        <span
          className={`mx-auto grid size-12 place-items-center rounded-2xl ${alert ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}
        >
          {icon}
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Secure admin workspace
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
          {body}
        </p>
      </section>
    </main>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function isMissingUserManagementFunctions(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const message = "message" in error ? String(error.message).toLowerCase() : "";
  const code = "code" in error ? String(error.code) : "";
  return (
    code === "PGRST202" ||
    code === "42883" ||
    message.includes("admin_list_users") ||
    message.includes("schema cache")
  );
}
