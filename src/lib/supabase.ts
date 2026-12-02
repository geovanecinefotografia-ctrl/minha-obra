import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type ContatoTipo = "pedreiro" | "ajudante" | "fornecedor" | "outro";
export type DespesaCategoria = "mao_de_obra" | "material" | "equipamento" | "outros";
export type Tema = "claro" | "escuro";
export type Paleta = "azul" | "verde" | "laranja" | "grafite";

export interface Membro {
  user_id: string;
  nome: string;
}

export interface Perfil {
  user_id: string;
  tema: Tema | null;
  paleta: Paleta | null;
  onboarding_concluido: boolean;
}

export interface Contato {
  id: string;
  tipo: ContatoTipo;
  nome: string;
  segmento: string | null;
  telefone: string | null;
  observacoes: string | null;
  created_at: string;
}

export interface Etapa {
  id: string;
  nome: string;
  orcado: number;
  ordem: number;
}

export interface Despesa {
  id: string;
  data: string;
  categoria: DespesaCategoria;
  descricao: string;
  valor: number;
  quantidade: number | null;
  unidade: string | null;
  valor_unitario: number | null;
  contato_id: string | null;
  etapa_id: string | null;
  comprovante_url: string | null;
  created_by: string | null;
  created_at: string;
}

export const CONTATO_TIPOS: { value: ContatoTipo; label: string }[] = [
  { value: "pedreiro", label: "Pedreiro" },
  { value: "ajudante", label: "Ajudante" },
  { value: "fornecedor", label: "Fornecedor" },
  { value: "outro", label: "Outro" },
];

export const CONTATO_TIPO_LABEL: Record<ContatoTipo, string> = {
  pedreiro: "Pedreiro",
  ajudante: "Ajudante",
  fornecedor: "Fornecedor",
  outro: "Outro",
};

const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const supabaseKey =
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ??
  (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}