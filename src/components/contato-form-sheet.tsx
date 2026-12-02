import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONTATO_TIPOS, type Contato, type ContatoTipo } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export interface ContatoFormValues {
  tipo: ContatoTipo;
  nome: string;
  segmento: string;
  telefone: string;
  observacoes: string;
}

interface ContatoFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Contato | null;
  saving: boolean;
  onSubmit: (values: ContatoFormValues) => Promise<void>;
}

export function ContatoFormSheet({
  open,
  onOpenChange,
  initial,
  saving,
  onSubmit,
}: ContatoFormSheetProps) {
  const [tipo, setTipo] = useState<ContatoTipo>("pedreiro");
  const [nome, setNome] = useState("");
  const [segmento, setSegmento] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTipo(initial?.tipo ?? "pedreiro");
      setNome(initial?.nome ?? "");
      setSegmento(initial?.segmento ?? "");
      setTelefone(initial?.telefone ?? "");
      setObservacoes(initial?.observacoes ?? "");
      setError(null);
    }
  }, [open, initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedNome = nome.trim();
    if (!trimmedNome) {
      setError("Informe o nome do contato.");
      return;
    }
    setError(null);
    await onSubmit({
      tipo,
      nome: trimmedNome,
      segmento: segmento.trim(),
      telefone: telefone.trim(),
      observacoes: observacoes.trim(),
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92vh] overflow-y-auto rounded-t-3xl px-5 pb-8 pt-6 sm:mx-auto sm:max-w-lg"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="text-xl font-bold">
            {initial ? "Editar contato" : "Novo contato"}
          </SheetTitle>
          <SheetDescription>
            Cadastre pedreiros, ajudantes, fornecedores ou outros contatos da obra.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Tipo</Label>
            <div className="grid grid-cols-2 gap-2">
              {CONTATO_TIPOS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTipo(item.value)}
                  className={cn(
                    "flex h-12 items-center justify-center rounded-xl border text-sm font-semibold transition-colors",
                    tipo === item.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contato-nome" className="text-sm font-semibold">
              Nome *
            </Label>
            <Input
              id="contato-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: João Silva ou Casa do Cimento"
              className="h-12 rounded-xl text-base"
              autoComplete="name"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contato-segmento" className="text-sm font-semibold">
              Segmento
            </Label>
            <Input
              id="contato-segmento"
              value={segmento}
              onChange={(e) => setSegmento(e.target.value)}
              placeholder="Ex: Elétrica, Hidráulica, Alvenaria, Areia"
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contato-telefone" className="text-sm font-semibold">
              Telefone / WhatsApp
            </Label>
            <Input
              id="contato-telefone"
              type="tel"
              inputMode="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="h-12 rounded-xl text-base"
              autoComplete="tel"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contato-obs" className="text-sm font-semibold">
              Observações
            </Label>
            <Textarea
              id="contato-obs"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Diária combinada, endereço, prazo de entrega..."
              rows={3}
              className="rounded-xl text-base"
            />
          </div>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <div className="flex gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              className="h-12 flex-1 rounded-xl text-base"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" className="h-12 flex-1 rounded-xl text-base font-semibold" disabled={saving}>
              {saving ? "Salvando..." : initial ? "Salvar alterações" : "Cadastrar"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}