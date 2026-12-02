import { useState } from "react";
import { Check, HardHat, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import type { Paleta, Tema } from "@/lib/supabase";
import { PALETA_OPTIONS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function OnboardingWizard() {
  const { membro, tema: currentTema, paleta: currentPaleta, previewTheme, saveThemePrefs } =
    useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedTema, setSelectedTema] = useState<Tema>(currentTema);
  const [selectedPaleta, setSelectedPaleta] = useState<Paleta>(currentPaleta);
  const [saving, setSaving] = useState(false);

  function handleSelectTema(next: Tema) {
    setSelectedTema(next);
    previewTheme(next, selectedPaleta);
  }

  function handleSelectPaleta(next: Paleta) {
    setSelectedPaleta(next);
    previewTheme("claro", next);
  }

  async function handleFinish() {
    setSaving(true);
    try {
      await saveThemePrefs({
        tema: selectedTema,
        paleta: selectedPaleta,
        onboarding_concluido: true,
      });
      toast.success("Preferências salvas!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível salvar suas preferências.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8 text-foreground">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HardHat className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Passo {step} de {selectedTema === "claro" ? 2 : 1}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            {step === 1
              ? `Olá${membro?.nome ? `, ${membro.nome}` : ""}! Escolha seu tema`
              : "Escolha sua paleta de cores"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {step === 1
              ? "Você pode alterar essa preferência depois em Configurações."
              : "Selecione a cor principal do modo claro."}
          </p>
        </div>

        {step === 1 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSelectTema("claro")}
              className={cn(
                "rounded-2xl border-2 p-4 text-left transition-all",
                selectedTema === "claro" ? "border-primary ring-2 ring-primary/20" : "border-border",
              )}
            >
              <div className="mb-3 overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between">
                  <div className="h-2.5 w-16 rounded-full bg-[#0F172A]" />
                  <div className="h-5 w-12 rounded-md bg-[#1D4ED8]" />
                </div>
                <div className="mt-2.5 space-y-1.5 rounded-lg bg-white p-2 shadow-xs">
                  <div className="h-2 w-20 rounded-full bg-[#0F172A]" />
                  <div className="h-2 w-28 rounded-full bg-[#475569]/60" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-base font-bold">
                  <Sun className="h-5 w-5 text-primary" />
                  Claro
                </span>
                {selectedTema === "claro" && <Check className="h-5 w-5 text-primary" />}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Ideal para uso sob luz forte na obra.</p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTema("escuro")}
              className={cn(
                "rounded-2xl border-2 p-4 text-left transition-all",
                selectedTema === "escuro" ? "border-primary ring-2 ring-primary/20" : "border-border",
              )}
            >
              <div className="mb-3 overflow-hidden rounded-xl border border-[#334155] bg-[#0F172A] p-3">
                <div className="flex items-center justify-between">
                  <div className="h-2.5 w-16 rounded-full bg-[#F1F5F9]" />
                  <div className="h-5 w-12 rounded-md bg-[#38BDF8]" />
                </div>
                <div className="mt-2.5 space-y-1.5 rounded-lg bg-[#1E293B] p-2">
                  <div className="h-2 w-20 rounded-full bg-[#F1F5F9]" />
                  <div className="h-2 w-28 rounded-full bg-[#CBD5E1]/70" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-base font-bold">
                  <Moon className="h-5 w-5 text-primary" />
                  Escuro
                </span>
                {selectedTema === "escuro" && <Check className="h-5 w-5 text-primary" />}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Mais conforto visual à noite.</p>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {PALETA_OPTIONS.map((opt) => {
              const active = selectedPaleta === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectPaleta(opt.value)}
                  className={cn(
                    "rounded-2xl border-2 bg-card p-3.5 text-left transition-all",
                    active ? "border-primary ring-2 ring-primary/20" : "border-border",
                  )}
                >
                  <div
                    className="mb-3 rounded-xl border border-black/10 p-2.5"
                    style={{ backgroundColor: opt.surface }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="h-5 w-10 rounded-md"
                        style={{ backgroundColor: opt.primary }}
                      />
                      <span
                        className="h-5 w-10 rounded-md"
                        style={{ backgroundColor: opt.accent }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-foreground">{opt.label}</span>
                    {active && <Check className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{opt.description}</p>
                </button>
              );
            })}
          </div>
        )}

        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex gap-2.5 p-4">
            {step === 2 && (
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-xl text-base"
                onClick={() => setStep(1)}
                disabled={saving}
              >
                Voltar
              </Button>
            )}
            {step === 1 && selectedTema === "claro" ? (
              <Button
                type="button"
                className="h-12 flex-1 rounded-xl text-base font-semibold"
                onClick={() => setStep(2)}
              >
                Próximo
              </Button>
            ) : (
              <Button
                type="button"
                className="h-12 flex-1 rounded-xl text-base font-semibold"
                onClick={() => void handleFinish()}
                disabled={saving}
              >
                {saving ? "Salvando..." : "Concluir"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}