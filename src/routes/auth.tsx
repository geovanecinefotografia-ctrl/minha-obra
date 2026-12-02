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
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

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
    if (mode === "signup" && password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setSubmitting(true);
    setConfirmationSent(false);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Login realizado!");
        navigate({ to: "/", replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.session) {
          toast.success("Conta criada com sucesso!");
          navigate({ to: "/", replace: true });
        } else {
          setConfirmationSent(true);
          toast.success("Verifique seu e-mail para confirmar a conta.");
        }
      }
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

        <Card className="rounded-2xl border-border shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">
              {mode === "login" ? "Entrar na sua conta" : "Criar conta"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Use seu e-mail e senha para acessar sua obra."
                : "Cadastre-se com e-mail e senha para começar."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {confirmationSent ? (
              <div className="space-y-4 rounded-xl bg-accent p-4 text-center text-sm text-accent-foreground">
                <p className="font-semibold">Confirme seu e-mail</p>
                <p>
                  Enviamos um link de confirmação para <strong>{email}</strong>. Abra o link e
                  depois volte para entrar.
                </p>
                <Button
                  variant="outline"
                  className="h-12 w-full rounded-xl text-base"
                  onClick={() => {
                    setConfirmationSent(false);
                    setMode("login");
                  }}
                >
                  Ir para login
                </Button>
              </div>
            ) : (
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
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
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
                  {submitting
                    ? "Aguarde..."
                    : mode === "login"
                      ? "Entrar"
                      : "Criar conta"}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 w-full rounded-xl text-sm text-muted-foreground"
                  onClick={() => setMode(mode === "login" ? "signup" : "login")}
                >
                  {mode === "login"
                    ? "Ainda não tem conta? Criar conta"
                    : "Já tem conta? Entrar"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}