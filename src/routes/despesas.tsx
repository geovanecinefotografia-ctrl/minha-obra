import { createFileRoute } from "@tanstack/react-router";
import { Receipt } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/despesas")({
  head: () => ({
    meta: [
      { title: "Despesas — ObraFácil" },
      { name: "description", content: "Controle de despesas e comprovantes da obra." },
      { property: "og:title", content: "Despesas — ObraFácil" },
      { property: "og:description", content: "Controle de despesas e comprovantes da obra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DespesasPage,
});

function DespesasPage() {
  return (
    <AppShell title="Despesas" subtitle="Lançamentos e comprovantes">
      <Card className="rounded-2xl border-dashed border-border bg-card">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <Receipt className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-foreground">Despesas em breve</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            A tabela <code>despesas</code> já está pronta no SQL. O lançamento de gastos e upload de
            comprovantes entram na Fase 2.
          </p>
        </CardContent>
      </Card>
    </AppShell>
  );
}