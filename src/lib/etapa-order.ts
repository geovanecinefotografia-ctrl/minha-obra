import type { Etapa } from "./supabase";

// Normalize the entire list so duplicate order values cannot undo a move.
export function reorderEtapas(etapas: readonly Etapa[], index: number, direction: -1 | 1) {
  const targetIndex = index + direction;
  const current = etapas[index];
  const target = etapas[targetIndex];
  if (!current || !target) return [];

  const reordered = [...etapas];
  reordered[index] = target;
  reordered[targetIndex] = current;
  return reordered
    .map((etapa, position) => ({ id: etapa.id, ordem: position + 1 }))
    .filter((update) => etapas.find((etapa) => etapa.id === update.id)?.ordem !== update.ordem);
}