import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Phone,
  MessageCircle,
  Pencil,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { ContatoFormSheet, type ContatoFormValues } from "@/components/contato-form-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  CONTATO_TIPOS,
  CONTATO_TIPO_LABEL,
  getSupabaseClient,
  type Contato,
  type ContatoTipo,
} from "@/lib/supabase";
import { getTelUrl, getWhatsAppUrl } from "@/lib/phone";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cadastros")({
  head: () => ({
    meta: [
      { title: "Cadastros — ObraFácil" },
      { name: "description", content: "Pedreiros, ajudantes e fornecedores da sua obra." },
      { property: "og:title", content: "Cadastros — ObraFácil" },
      { property: "og:description", content: "Pedreiros, ajudantes e fornecedores da sua obra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CadastrosPage,
});

function CadastrosPage() {
  const { user, isConfigured } = useAuth();
  const queryClient = useQueryClient();

  const [busca, setBusca] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState<ContatoTipo | "todos">("todos");
  const [segmentoFiltro, setSegmentoFiltro] = useState<string>("todos");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Contato | null>(null);
  const [deleting, setDeleting] = useState<Contato | null>(null);

  const { data: contatos = [], isLoading } = useQuery<Contato[]>({
    queryKey: ["contatos", user?.id],
    enabled: Boolean(isConfigured && user),
    queryFn: async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("contatos")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Contato[];
    },
  });

  const segmentos = useMemo(() => {
    const set = new Set<string>();
    for (const c of contatos) {
      const seg = c.segmento?.trim();
      if (seg) set.add(seg);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [contatos]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return contatos.filter((c) => {
      if (tipoFiltro !== "todos" && c.tipo !== tipoFiltro) return false;
      if (segmentoFiltro !== "todos" && (c.segmento?.trim() ?? "") !== segmentoFiltro) return false;
      if (!q) return true;
      return (
        c.nome.toLowerCase().includes(q) ||
        (c.segmento?.toLowerCase().includes(q) ?? false) ||
        (c.telefone?.toLowerCase().includes(q) ?? false) ||
        (c.observacoes?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [contatos, busca, tipoFiltro, segmentoFiltro]);

  const saveMutation = useMutation({
    mutationFn: async (values: ContatoFormValues) => {
      const supabase = getSupabaseClient();
      if (!supabase || !user) {
        throw new Error("Conecte seu Supabase externo e faça login para salvar.");
      }
      const payload = {
        tipo: values.tipo,
        nome: values.nome,
        segmento: values.segmento || null,
        telefone: values.telefone || null,
        observacoes: values.observacoes || null,
      };
      if (editing) {
        const { error } = await supabase.from("contatos").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("contatos")
          .insert({ ...payload, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contatos"] });
      toast.success(editing ? "Contato atualizado!" : "Contato cadastrado!");
      setSheetOpen(false);
      setEditing(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Não foi possível salvar o contato.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = getSupabaseClient();
      if (!supabase) throw new Error("Supabase não conectado.");
      const { error } = await supabase.from("contatos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contatos"] });
      toast.success("Contato excluído.");
      setDeleting(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao excluir contato.");
    },
  });

  function openCreate() {
    setEditing(null);
    setSheetOpen(true);
  }

  function openEdit(contato: Contato) {
    setEditing(contato);
    setSheetOpen(true);
  }

  return (
    <AppShell
      title="Cadastros"
      subtitle={`${filtrados.length} ${filtrados.length === 1 ? "contato" : "contatos"}`}
      action={
        <Button onClick={openCreate} className="h-11 rounded-xl px-4 text-sm font-semibold">
          <Plus className="mr-1.5 h-5 w-5" />
          Novo
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Busca e filtro por segmento */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar nome, segmento ou telefone..."
              className="h-12 rounded-xl bg-card pl-11 pr-10 text-base"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca("")}
                aria-label="Limpar busca"
                className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {segmentos.length > 0 && (
            <Select value={segmentoFiltro} onValueChange={setSegmentoFiltro}>
              <SelectTrigger className="h-12 w-full rounded-xl bg-card text-base sm:w-52">
                <SelectValue placeholder="Segmento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os segmentos</SelectItem>
                {segmentos.map((seg) => (
                  <SelectItem key={seg} value={seg}>
                    {seg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Filtro por tipo */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTipoFiltro("todos")}
            className={cn(
              "h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors",
              tipoFiltro === "todos"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Todos
          </button>
          {CONTATO_TIPOS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTipoFiltro(item.value)}
              className={cn(
                "h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors",
                tipoFiltro === item.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Lista de contatos */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-border bg-card">
            <CardContent className="flex flex-col items-center px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
                <Users className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-foreground">
                {contatos.length === 0 ? "Nenhum contato cadastrado" : "Nenhum resultado encontrado"}
              </h2>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                {contatos.length === 0
                  ? "Cadastre pedreiros, ajudantes e fornecedores para ligar ou chamar no WhatsApp com um toque."
                  : "Tente limpar a busca ou trocar o filtro."}
              </p>
              {contatos.length === 0 && (
                <Button onClick={openCreate} className="mt-5 h-12 rounded-xl px-6 text-base font-semibold">
                  <Plus className="mr-2 h-5 w-5" />
                  Cadastrar primeiro contato
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtrados.map((contato) => {
              const waUrl = getWhatsAppUrl(contato.telefone);
              const telUrl = getTelUrl(contato.telefone);
              return (
                <Card key={contato.id} className="rounded-2xl border-border bg-card shadow-xs">
                  <CardContent className="space-y-3.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-lg font-bold text-foreground">
                            {contato.nome}
                          </h2>
                          <Badge variant="secondary" className="rounded-lg text-xs font-semibold">
                            {CONTATO_TIPO_LABEL[contato.tipo]}
                          </Badge>
                        </div>
                        {contato.segmento && (
                          <p className="text-sm font-medium text-muted-foreground">
                            {contato.segmento}
                          </p>
                        )}
                        {contato.telefone && (
                          <p className="text-sm text-foreground">{contato.telefone}</p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 rounded-xl text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(contato)}
                          aria-label={`Editar ${contato.nome}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 rounded-xl text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleting(contato)}
                          aria-label={`Excluir ${contato.nome}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {contato.observacoes && (
                      <p className="rounded-xl bg-muted/70 px-3 py-2 text-sm text-muted-foreground">
                        {contato.observacoes}
                      </p>
                    )}

                    {(waUrl || telUrl) && (
                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 text-base font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90"
                          >
                            <MessageCircle className="h-5 w-5" />
                            WhatsApp
                          </a>
                        )}
                        {telUrl && (
                          <a
                            href={telUrl}
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 text-base font-semibold text-secondary-foreground transition-colors hover:bg-accent"
                          >
                            <Phone className="h-5 w-5" />
                            Ligar
                          </a>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <ContatoFormSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditing(null);
        }}
        initial={editing}
        saving={saveMutation.isPending}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values);
        }}
      />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir contato?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleting?.nome}</strong>? Essa ação não pode
              ser desfeita.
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