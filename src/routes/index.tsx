import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutDashboard, Users, ListChecks } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Painel — ObraFácil" },
      { name: "description", content: "Visão geral da sua obra residencial." },
      { property: "og:title", content: "Painel — ObraFácil" },
      { property: "og:description", content: "Visão geral da sua obra residencial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AppShell title="Painel" subtitle="Visão geral da obra">
      <Card className="rounded-2xl border-dashed border-border bg-card">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <LayoutDashboard className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-foreground">Painel em construção</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Os resumos de orçamento, gastos por etapa e indicadores da obra entram na próxima fase.
          </p>
          <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
            <Button asChild className="h-12 w-full rounded-xl text-base font-semibold">
              <Link to="/cadastros">
                <Users className="mr-2 h-5 w-5" />
                Ir para Cadastros
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-12 w-full rounded-xl text-base">
              <Link to="/etapas">
                <ListChecks className="mr-2 h-5 w-5" />
                Ver Etapas
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
