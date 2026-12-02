import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HardHat, AlertTriangle, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — ObraFácil" },
      { name: "description", content: "Acesse sua conta para gerenciar sua obra residencial." },
      { property: "og:title", content: "Entrar — ObraFácil" },
      { property: "og:description", content: "Acesse sua conta para gerenciar sua obra residencial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, unauthorizedMessage, clearUnauthorized } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate({ to: "/", replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) {
      toast.error("Conecte seu projeto Supabase externo antes de entrar.");
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toast.error("Preencha e-mail e senha.");
      return;
    }

    setSubmitting(true);
    clearUnauthorized();

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      navigate({ to: "/", replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HardHat className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">ObraFácil</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestão simples da sua obra residencial
          </p>
        </div>

        {!isSupabaseConfigured && (
          <Card className="border-primary/30 bg-accent/60">
            <CardContent className="flex items-start gap-3 p-4 text-sm text-accent-foreground">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="space-y-1">
                <p className="font-semibold">Supabase externo ainda não conectado</p>
                <p className="text-xs leading-relaxed opacity-90">
                  Conecte seu projeto em Configurações → General → External Supabase (ou configure{" "}
                  <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>) e execute o
                  script SQL das tabelas no SQL Editor.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {unauthorizedMessage && (
          <Card className="border-destructive/40 bg-destructive/10">
            <CardContent className="flex items-center gap-3 p-4 text-sm font-medium text-destructive">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{unauthorizedMessage}</span>
            </CardContent>
          </Card>
        )}

        <Card className="rounded-2xl border-border shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Entrar na sua conta</CardTitle>
            <CardDescription>
              Acesso restrito aos membros cadastrados da obra.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email" className="text-sm font-semibold">
                  E-mail
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="auth-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="h-12 rounded-xl pl-11 text-base"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="auth-password" className="text-sm font-semibold">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="auth-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 rounded-xl pl-11 text-base"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-xl text-base font-semibold"
                disabled={submitting || !isSupabaseConfigured}
              >
                {submitting ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}