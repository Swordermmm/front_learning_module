import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import {
  getMe,
  login as apiLogin,
  logout as apiLogout,
  refreshSession,
  register as apiRegister,
  subscribeSession,
} from "@/api/api";
import type { LoginInput, Me, RegisterInput } from "@/types/api";
import { PageLayout, SectionCard, InfoRow } from "@/components/layout/Layout";

interface SessionState {
  status: "loading" | "guest" | "authed";
  me: Me | null;
}

interface SessionContextValue extends SessionState {
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<SessionState>({ status: "loading", me: null });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const restored = await refreshSession();
      if (cancelled) return;
      if (!restored) {
        setState({ status: "guest", me: null });
        return;
      }
      try {
        const me = await getMe();
        if (!cancelled) setState({ status: "authed", me });
      } catch {
        if (!cancelled) setState({ status: "guest", me: null });
      }
    })();
    const unsubscribe = subscribeSession((authenticated) => {
      if (!authenticated) {
        setState((current) =>
          current.status === "authed" ? { status: "guest", me: null } : current,
        );
      }
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    await apiLogin(input);
    const me = await getMe();
    setState({ status: "authed", me });
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    await apiRegister(input);
    const me = await getMe();
    setState({ status: "authed", me });
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setState({ status: "guest", me: null });
  }, []);

  return (
    <SessionContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </SessionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- хук сессии рядом с провайдером
export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession вне SessionProvider");
  return context;
};

export const RequireAuth = () => {
  const { status } = useSession();
  if (status === "loading") {
    return (
      <PageLayout courseTitle="Рецензия и доработка" crumbs={[{ label: "Сессия" }]}>
        <SectionCard icon="warning" title="Состояние сессии">
          <InfoRow label="Запрос">Выполняется…</InfoRow>
        </SectionCard>
      </PageLayout>
    );
  }
  if (status === "guest") return <Navigate to="/login" replace />;
  return <Outlet />;
};
