import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, LogOut, Moon, Sun, User } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import type { Paleta, Tema } from "@/lib/supabase";
import { PALETA_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — ObraFácil" },
      { name: "description", content: "Personalize tema, paleta de cores e conta no ObraFácil." },
      { property: "og:title", content: "Configurações — ObraFácil" },
      {
        property: "og:description",
        content: "Personalize tema, paleta de cores e conta no ObraFácil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConfiguracoesPage,
});

function ConfiguracoesPage() {
  const { user, membro, tema, paleta, saveThemePrefs, signOut } = useAuth();
  const [saving, setSaving] = useState(false);

  async function handleTemaChange(nextTema: Tema) {
    setSaving(true);
    try {
      await saveThemePrefs({ tema: nextTema, paleta });
      toast.success("Tema atualizado!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar tema.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePaletaChange(nextPaleta: Paleta) {
    setSaving(true);
    try {
      await saveThemePrefs({ tema: "claro", paleta: nextPaleta });
      toast.success("Paleta atualizada!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar paleta.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Configurações" subtitle="Aparência e conta">
      <div className="space-y-4">
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Tema</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleTemaChange("claro")}
              className={cn(
                "flex h-14 items-center justify-between rounded-xl border-2 px-4 text-base font-semibold transition-colors",
                tema === "claro"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <Sun className="h-5 w-5" />
                Claro
              </span>
              {tema === "claro" && <Check className="h-5 w-5 text-primary" />}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleTemaChange("escuro")}
              className={cn(
                "flex h-14 items-center justify-between rounded-xl border-2 px-4 text-base font-semibold transition-colors",
                tema === "escuro"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <Moon className="h-5 w-5" />
                Escuro
              </span>
              {tema === "escuro" && <Check className="h-5 w-5 text-primary" />}
            </button>
          </CardContent>
        </Card>

        {tema === "claro" && (
          <Card className="rounded-2xl border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Paleta do modo claro</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {PALETA_OPTIONS.map((opt) => {
                const active = paleta === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={saving}
                    onClick={() => void handlePaletaChange(opt.value)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border-2 p-3.5 text-left transition-colors",
                      active ? "border-primary bg-accent/50" : "border-border bg-background",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: opt.primary }}
                      />
                      <div>
                        <p className="text-sm font-bold text-foreground">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.description}</p>
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        )}

        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-foreground">
                  {membro?.nome ?? "Membro da obra"}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {user?.email ?? "Não conectado"}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="h-12 w-full rounded-xl text-base font-semibold text-destructive hover:text-destructive"
              onClick={() => void signOut()}
            >
              <LogOut className="mr-2 h-5 w-5" />
              Sair da conta
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}