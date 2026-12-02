import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, ListChecks, Pencil, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getSupabaseClient, type Etapa } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

const currencyFmt = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const Route = createFileRoute("/etapas")({
  head: () => ({
    meta: [
      { title: "Etapas — ObraFácil" },
      { name: "description", content: "Organize as etapas e o orçamento previsto da sua obra." },
      { property: "og:title", content: "Etapas — ObraFácil" },
      { property: "og:description", content: "Organize as etapas e o orçamento previsto da sua obra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EtapasPage,
});

function EtapasPage() {
  const { user, isConfigured } = useAuth();
  const queryClient = useQueryClient();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Etapa | null>(null);
  const [deleting, setDeleting] = useState<Etapa | null>(null);
  const [nome, setNome] = useState("");
  const [orcado, setOrcado] = useState("");
  const [ordem, setOrdem] = useState("1");

  const { data: etapas = [], isLoading } = useQuery<Etapa[]>({
    queryKey: ["etapas"],
    enabled: Boolean(isConfigured && user),
    queryFn: async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("etapas")
        .select("*")
        .order("ordem", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Etapa[];
    },
  });

  const totalOrcado = etapas.reduce((sum, e) => sum + Number(e.orcado || 0), 0);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const supabase = getSupabaseClient();
      if (!supabase || !user) {
        throw new Error("Conecte seu Supabase externo e faça login para salvar.");
      }
      const trimmed = nome.trim();
      if (!trimmed) throw new Error("Informe o nome da etapa.");
      const parsedOrcado = Number(orcado.replace(",", ".")) || 0;
      if (parsedOrcado < 0) throw new Error("O valor orçado não pode ser negativo.");
      const parsedOrdem = Number.parseInt(ordem, 10) || 1;

      if (editing) {
        const { error } = await supabase
          .from("etapas")
          .update({ nome: trimmed, orcado: parsedOrcado, ordem: parsedOrdem })
          .eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("etapas")
          .insert({ nome: trimmed, orcado: parsedOrcado, ordem: parsedOrdem });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas"] });
      toast.success(editing ? "Etapa atualizada!" : "Etapa criada!");
      setSheetOpen(false);
      setEditing(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Não foi possível salvar a etapa.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error("Supabase não conectado.");
      const { error } = await supabase.from("etapas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas"] });
      toast.success("Etapa excluída.");
      setDeleting(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao excluir etapa.");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ index, direction }: { index: number; direction: -1 | 1 }) => {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error("Supabase não conectado.");
      const targetIndex = index + direction;
      const current = etapas[index];
      const target = etapas[targetIndex];
      if (!current || !target) return;

      const currentOrdem = current.ordem;
      const targetOrdem = target.ordem === current.ordem ? targetIndex + 1 : target.ordem;

      const [res1, res2] = await Promise.all([
        supabase.from("etapas").update({ ordem: targetOrdem }).eq("id", current.id),
        supabase.from("etapas").update({ ordem: currentOrdem }).eq("id", target.id),
      ]);
      if (res1.error) throw res1.error;
      if (res2.error) throw res2.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao reordenar etapas.");
    },
  });

  function openCreate() {
    setEditing(null);
    setNome("");
    setOrcado("");
    setOrdem(String(etapas.length + 1));
    setSheetOpen(true);
  }

  function openEdit(etapa: Etapa) {
    setEditing(etapa);
    setNome(etapa.nome);
    setOrcado(String(etapa.orcado));
    setOrdem(String(etapa.ordem));
    setSheetOpen(true);
  }

  return (
    <AppShell
      title="Etapas"
      subtitle={etapas.length > 0 ? `Orçado: ${currencyFmt.format(totalOrcado)}` : "Planejamento da obra"}
      action={
        <Button onClick={openCreate} className="h-11 rounded-xl px-4 text-sm font-semibold">
          <Plus className="mr-1.5 h-5 w-5" />
          Nova
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : etapas.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-border bg-card">
          <CardContent className="flex flex-col items-center px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
              <ListChecks className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">Nenhuma etapa cadastrada</h2>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Adicione as fases da obra (ex: Fundação, Alvenaria, Acabamento) e o valor orçado.
            </p>
            <Button onClick={openCreate} className="mt-5 h-12 rounded-xl px-6 text-base font-semibold">
              <Plus className="mr-2 h-5 w-5" />
              Criar primeira etapa
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {etapas.map((etapa, index) => (
            <Card key={etapa.id} className="rounded-2xl border-border bg-card shadow-xs">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-bold text-primary">
                    {etapa.ordem}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-foreground">{etapa.nome}</h2>
                    <p className="text-sm font-medium text-muted-foreground">
                      Orçado: {currencyFmt.format(Number(etapa.orcado || 0))}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground"
                    disabled={index === 0 || reorderMutation.isPending}
                    onClick={() => reorderMutation.mutate({ index, direction: -1 })}
                    aria-label={`Subir ${etapa.nome}`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground"
                    disabled={index === etapas.length - 1 || reorderMutation.isPending}
                    onClick={() => reorderMutation.mutate({ index, direction: 1 })}
                    aria-label={`Descer ${etapa.nome}`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 rounded-xl text-muted-foreground hover:text-foreground"
                    onClick={() => openEdit(etapa)}
                    aria-label={`Editar ${etapa.nome}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 rounded-xl text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleting(etapa)}
                    aria-label={`Excluir ${etapa.nome}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl px-5 pb-8 pt-6 sm:mx-auto sm:max-w-lg"
        >
          <SheetHeader className="text-left">
            <SheetTitle className="text-xl font-bold">
              {editing ? "Editar etapa" : "Nova etapa"}
            </SheetTitle>
            <SheetDescription>Defina o nome, ordem e valor orçado da etapa.</SheetDescription>
          </SheetHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="mt-5 space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="etapa-nome" className="text-sm font-semibold">
                Nome *
              </Label>
              <Input
                id="etapa-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Fundação, Alvenaria, Elétrica"
                className="h-12 rounded-xl text-base"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="etapa-orcado" className="text-sm font-semibold">
                  Orçado (R$)
                </Label>
                <Input
                  id="etapa-orcado"
                  inputMode="decimal"
                  value={orcado}
                  onChange={(e) => setOrcado(e.target.value)}
                  placeholder="0,00"
                  className="h-12 rounded-xl text-base"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="etapa-ordem" className="text-sm font-semibold">
                  Ordem
                </Label>
                <Input
                  id="etapa-ordem"
                  type="number"
                  min={1}
                  value={ordem}
                  onChange={(e) => setOrdem(e.target.value)}
                  className="h-12 rounded-xl text-base"
                />
              </div>
            </div>
            <div className="flex gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-xl text-base"
                onClick={() => setSheetOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="h-12 flex-1 rounded-xl text-base font-semibold"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Salvando..." : editing ? "Salvar" : "Criar etapa"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir etapa?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleting?.nome}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="h-12 rounded-xl text-base">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="h-12 rounded-xl bg-destructive text-base text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}