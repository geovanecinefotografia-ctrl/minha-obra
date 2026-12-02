import type { Paleta, Tema } from "./supabase";

export const THEME_STORAGE_KEY = "obrafacil-theme";
export const DEFAULT_TEMA: Tema = "claro";
export const DEFAULT_PALETA: Paleta = "azul";

export interface ThemePrefs {
  tema: Tema;
  paleta: Paleta;
}

export const PALETA_OPTIONS: {
  value: Paleta;
  label: string;
  description: string;
  primary: string;
  accent: string;
  surface: string;
}[] = [
  {
    value: "azul",
    label: "Azul",
    description: "Clássico e técnico",
    primary: "#1D4ED8",
    accent: "#DBEAFE",
    surface: "#F8FAFC",
  },
  {
    value: "verde",
    label: "Verde",
    description: "Natural e equilibrado",
    primary: "#15803D",
    accent: "#DCFCE7",
    surface: "#F6FBF8",
  },
  {
    value: "laranja",
    label: "Laranja",
    description: "Energia de canteiro",
    primary: "#C2410C",
    accent: "#FFEDD5",
    surface: "#FDF9F6",
  },
  {
    value: "grafite",
    label: "Grafite",
    description: "Neutro e discreto",
    primary: "#334155",
    accent: "#E2E8F0",
    surface: "#F8FAFC",
  },
];

export function isValidTema(value: unknown): value is Tema {
  return value === "claro" || value === "escuro";
}

export function isValidPaleta(value: unknown): value is Paleta {
  return value === "azul" || value === "verde" || value === "laranja" || value === "grafite";
}

export function readStoredTheme(): ThemePrefs {
  if (typeof window === "undefined") {
    return { tema: DEFAULT_TEMA, paleta: DEFAULT_PALETA };
  }
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return { tema: DEFAULT_TEMA, paleta: DEFAULT_PALETA };
    const parsed = JSON.parse(raw) as { tema?: unknown; paleta?: unknown };
    return {
      tema: isValidTema(parsed.tema) ? parsed.tema : DEFAULT_TEMA,
      paleta: isValidPaleta(parsed.paleta) ? parsed.paleta : DEFAULT_PALETA,
    };
  } catch {
    return { tema: DEFAULT_TEMA, paleta: DEFAULT_PALETA };
  }
}

export function applyThemeToDom(tema: Tema, paleta: Paleta) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset["theme"] = tema;
  root.dataset["palette"] = paleta;
  root.classList.toggle("dark", tema === "escuro");
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ tema, paleta }));
  } catch {
    // ignore storage errors
  }
}

export const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("${THEME_STORAGE_KEY}");var p=raw?JSON.parse(raw):{};var t=p.tema==="escuro"?"escuro":"claro";var pal=(p.paleta==="azul"||p.paleta==="verde"||p.paleta==="laranja"||p.paleta==="grafite")?p.paleta:"azul";var r=document.documentElement;r.dataset.theme=t;r.dataset.palette=pal;r.classList.toggle("dark",t==="escuro");}catch(e){document.documentElement.dataset.theme="claro";document.documentElement.dataset.palette="azul";}})();`;