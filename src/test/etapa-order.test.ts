import { describe, expect, it } from "vitest";
import { reorderEtapas } from "@/lib/etapa-order";
import type { Etapa } from "@/lib/supabase";

function etapa(id: string, ordem: number): Etapa {
  return { id, nome: id, ordem, orcado: 100 };
}

function applyMove(etapas: Etapa[], index: number, direction: -1 | 1) {
  const updates = reorderEtapas(etapas, index, direction);
  return etapas.map((item) => ({
    ...item,
    ordem: updates.find((update) => update.id === item.id)?.ordem ?? item.ordem,
  })).sort((a, b) => a.ordem - b.ordem);
}

describe("reordenação das etapas da obra", () => {
  it("sobe a etapa mesmo quando ambas têm ordem 1", () => {
    const result = applyMove([etapa("Fundação", 1), etapa("Alvenaria", 1)], 1, -1);
    expect(result.map(({ id, ordem }) => ({ id, ordem }))).toEqual([
      { id: "Alvenaria", ordem: 1 }, { id: "Fundação", ordem: 2 },
    ]);
  });

  it("desce a etapa e mantém as demais na sequência", () => {
    const result = applyMove([etapa("Fundação", 1), etapa("Alvenaria", 1), etapa("Elétrica", 1)], 0, 1);
    expect(result.map(({ id, ordem }) => ({ id, ordem }))).toEqual([
      { id: "Alvenaria", ordem: 1 }, { id: "Fundação", ordem: 2 }, { id: "Elétrica", ordem: 3 },
    ]);
  });

  it("não permite subir a primeira nem descer a última", () => {
    const etapas = [etapa("Fundação", 1), etapa("Alvenaria", 2)];
    expect(reorderEtapas(etapas, 0, -1)).toEqual([]);
    expect(reorderEtapas(etapas, 1, 1)).toEqual([]);
  });
});