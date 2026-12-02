import { useEffect, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Receipt,
  Users,
  ListChecks,
  LogOut,
  HardHat,
  AlertTriangle,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Painel", icon: LayoutDashboard },
  { to: "/despesas", label: "Despesas", icon: Receipt },
  { to: "/cadastros", label: "Cadastros", icon: Users },
  { to: "/etapas", label: "Etapas", icon: ListChecks },
] as const;

interface AppShellProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function AppShell({ title, subtitle, action, children }: AppShellProps) {
  const { user, membro, perfil, loading, isConfigured, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (isConfigured && !loading && !user) {
      navigate({ to: "/auth", replace: true });
    }
  }, [isConfigured, loading, user, navigate]);

  if (isConfigured && (loading || !user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <HardHat className="h-8 w-8 animate-pulse text-primary" />
          <p className="text-sm font-medium">Carregando sua obra...</p>
        </div>
      </div>
    );
  }

  if (isConfigured && user && perfil && !perfil.onboarding_concluido) {
    return <OnboardingWizard />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r md:border-sidebar-border md:bg-sidebar">
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HardHat className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-tight text-sidebar-foreground">
              ObraFácil
            </p>
            <p className="text-xs text-muted-foreground">Gestão residencial</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-3" aria-label="Navegação principal">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex h-12 items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
          <Link
            to="/configuracoes"
            className={cn(
              "flex h-12 items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors",
              pathname === "/configuracoes"
                ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Settings className="h-5 w-5 shrink-0" />
            <span>Configurações</span>
          </Link>
        </nav>

        <div className="border-t border-sidebar-border p-3">
          {user ? (
            <div className="space-y-2">
              <p className="truncate px-2 text-xs font-medium text-foreground">
                {membro?.nome ?? user.email}
              </p>
              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-2 rounded-xl text-sm"
                onClick={() => void signOut()}
              >
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline" className="h-11 w-full rounded-xl text-sm">
              <Link to="/auth">Conectar / Entrar</Link>
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:pl-64">
        {!isConfigured && (
          <div className="border-b border-border bg-accent px-4 py-2.5 text-sm text-accent-foreground">
            <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Supabase externo não conectado. Conecte para salvar seus dados.</span>
              </div>
              <Link to="/auth" className="shrink-0 font-semibold underline underline-offset-4">
                Configurar
              </Link>
            </div>
          </div>
        )}

        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 md:px-6">
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-tight text-foreground">
                {title}
              </h1>
              {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {action}
              <Button
                asChild
                variant="ghost"
                size="icon"
                className={cn(
                  "h-11 w-11 rounded-xl md:hidden",
                  pathname === "/configuracoes" && "bg-accent text-primary",
                )}
                aria-label="Configurações"
              >
                <Link to="/configuracoes">
                  <Settings className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 pb-28 pt-5 md:px-6 md:pb-10">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegação inferior"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur pb-safe md:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium transition-colors",
                  active ? "bg-accent text-primary font-semibold" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}