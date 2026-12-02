import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  getSupabaseClient,
  isSupabaseConfigured,
  type Membro,
  type Paleta,
  type Perfil,
  type Tema,
} from "./supabase";
import {
  applyThemeToDom,
  DEFAULT_PALETA,
  DEFAULT_TEMA,
  isValidPaleta,
  isValidTema,
  readStoredTheme,
} from "./theme";

interface AuthContextValue {
  user: User | null;
  membro: Membro | null;
  perfil: Perfil | null;
  tema: Tema;
  paleta: Paleta;
  loading: boolean;
  isConfigured: boolean;
  unauthorizedMessage: string | null;
  clearUnauthorized: () => void;
  previewTheme: (tema: Tema, paleta: Paleta) => void;
  saveThemePrefs: (prefs: {
    tema: Tema;
    paleta: Paleta;
    onboarding_concluido?: boolean;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [membro, setMembro] = useState<Membro | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [tema, setTema] = useState<Tema>(DEFAULT_TEMA);
  const [paleta, setPaleta] = useState<Paleta>(DEFAULT_PALETA);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [unauthorizedMessage, setUnauthorizedMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    const stored = readStoredTheme();
    setTema(stored.tema);
    setPaleta(stored.paleta);
    applyThemeToDom(stored.tema, stored.paleta);
  }, []);

  const hydrateAuthorizedUser = useCallback(
    async (authUser: User) => {
      const supabase = getSupabaseClient();
      if (!supabase) return false;

      const { data: membroData, error: membroError } = await supabase
        .from("membros")
        .select("user_id, nome")
        .eq("user_id", authUser.id)
        .maybeSingle();

      if (membroError || !membroData) {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
        setUser(null);
        setMembro(null);
        setPerfil(null);
        setUnauthorizedMessage("Acesso não autorizado");
        toast.error("Acesso não autorizado");
        navigate({ to: "/auth", replace: true });
        return false;
      }

      const { data: perfilData } = await supabase
        .from("perfis")
        .select("user_id, tema, paleta, onboarding_concluido")
        .eq("user_id", authUser.id)
        .maybeSingle();

      const resolvedPerfil: Perfil = perfilData
        ? (perfilData as Perfil)
        : {
            user_id: authUser.id,
            tema: null,
            paleta: null,
            onboarding_concluido: false,
          };

      const stored = readStoredTheme();
      const nextTema: Tema = isValidTema(resolvedPerfil.tema) ? resolvedPerfil.tema : stored.tema;
      const nextPaleta: Paleta = isValidPaleta(resolvedPerfil.paleta)
        ? resolvedPerfil.paleta
        : stored.paleta;

      setUnauthorizedMessage(null);
      setUser(authUser);
      setMembro(membroData as Membro);
      setPerfil(resolvedPerfil);
      setTema(nextTema);
      setPaleta(nextPaleta);
      applyThemeToDom(nextTema, nextPaleta);
      return true;
    },
    [navigate, queryClient],
  );

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        if (session?.user) {
          setLoading(true);
          void hydrateAuthorizedUser(session.user).finally(() => {
            if (!active) return;
            setLoading(false);
            queryClient.invalidateQueries();
          });
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setMembro(null);
        setPerfil(null);
        setLoading(false);
      }
    });

    supabase.auth
      .getUser()
      .then(async ({ data }) => {
        if (!active) return;
        if (data.user) {
          await hydrateAuthorizedUser(data.user);
        } else {
          setUser(null);
          setMembro(null);
          setPerfil(null);
        }
        if (!active) return;
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setMembro(null);
        setPerfil(null);
        setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrateAuthorizedUser, queryClient]);

  const previewTheme = useCallback((nextTema: Tema, nextPaleta: Paleta) => {
    setTema(nextTema);
    setPaleta(nextPaleta);
    applyThemeToDom(nextTema, nextPaleta);
  }, []);

  const saveThemePrefs = useCallback(
    async (prefs: { tema: Tema; paleta: Paleta; onboarding_concluido?: boolean }) => {
      const nextOnboarding = prefs.onboarding_concluido ?? perfil?.onboarding_concluido ?? true;
      setTema(prefs.tema);
      setPaleta(prefs.paleta);
      applyThemeToDom(prefs.tema, prefs.paleta);

      const supabase = getSupabaseClient();
      if (!supabase || !user) return;

      const payload: Perfil = {
        user_id: user.id,
        tema: prefs.tema,
        paleta: prefs.paleta,
        onboarding_concluido: nextOnboarding,
      };

      const { error } = await supabase.from("perfis").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      setPerfil(payload);
    },
    [perfil?.onboarding_concluido, user],
  );

  async function signOut() {
    const supabase = getSupabaseClient();
    await queryClient.cancelQueries();
    queryClient.clear();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setMembro(null);
    setPerfil(null);
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        membro,
        perfil,
        tema,
        paleta,
        loading,
        isConfigured: isSupabaseConfigured,
        unauthorizedMessage,
        clearUnauthorized: () => setUnauthorizedMessage(null),
        previewTheme,
        saveThemePrefs,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return ctx;
}