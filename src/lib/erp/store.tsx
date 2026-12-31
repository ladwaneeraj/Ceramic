"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ERPData, Role, User } from "./types";
import { seedData, users } from "./seed";

const DATA_KEY = "cs-erp-v2";
const ROLE_KEY = "cs-erp-role";

type Ctx = {
  data: ERPData;
  users: User[];
  role: Role;
  user: User;
  hydrated: boolean;
  setRole: (r: Role) => void;
  /** Mutate a working copy of the whole dataset; it is persisted + logged. */
  act: (mutator: (draft: ERPData) => void, auditMsg?: string) => void;
  reset: () => void;
};

const ErpContext = createContext<Ctx | null>(null);

function clone<T>(v: T): T {
  if (typeof structuredClone === "function") return structuredClone(v);
  return JSON.parse(JSON.stringify(v));
}

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ERPData>(() => seedData());
  const [role, setRoleState] = useState<Role>("admin");
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage once, after mount (static export → client only).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) setData(JSON.parse(raw));
      const r = localStorage.getItem(ROLE_KEY) as Role | null;
      if (r) setRoleState(r);
    } catch {
      /* corrupt storage → fall back to seed */
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((next: ERPData) => {
    setData(next);
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(next));
    } catch {
      /* quota / private mode — stay in memory */
    }
  }, []);

  const act = useCallback<Ctx["act"]>(
    (mutator, auditMsg) => {
      setData((prev) => {
        const draft = clone(prev);
        mutator(draft);
        if (auditMsg) {
          const actor = users.find((u) => u.role === role)?.name ?? "System";
          draft.audit = [
            { id: "a" + Date.now(), actor, action: auditMsg, date: new Date().toISOString().slice(0, 10) },
            ...draft.audit,
          ].slice(0, 60);
        }
        try {
          localStorage.setItem(DATA_KEY, JSON.stringify(draft));
        } catch {
          /* ignore */
        }
        return draft;
      });
    },
    [role],
  );

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
    try {
      localStorage.setItem(ROLE_KEY, r);
    } catch {
      /* ignore */
    }
  }, []);

  const reset = useCallback(() => {
    const fresh = seedData();
    persist(fresh);
  }, [persist]);

  const user = useMemo(() => users.find((u) => u.role === role) ?? users[0], [role]);

  const value = useMemo<Ctx>(
    () => ({ data, users, role, user, hydrated, setRole, act, reset }),
    [data, role, user, hydrated, setRole, act, reset],
  );

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp(): Ctx {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error("useErp must be used inside <ErpProvider>");
  return ctx;
}
