"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SessionState {
  accessToken: string | null;
  refreshToken: string | null;
  organizationId: string | null;
  setSession: (payload: { accessToken: string; refreshToken: string; organizationId: string }) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      organizationId: null,
      setSession: ({ accessToken, refreshToken, organizationId }) => set({ accessToken, refreshToken, organizationId }),
      clearSession: () => set({ accessToken: null, refreshToken: null, organizationId: null })
    }),
    {
      name: "rankforge-session",
      storage: createJSONStorage(() => localStorage)
    }
  )
);
