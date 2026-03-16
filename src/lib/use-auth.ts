"use client";

import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { useAuthStore } from "@/lib/auth-store";

export const useAuth = () => {
  const authState = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      isLoading: state.isLoading,
      initialized: state.initialized,
      authError: state.authError,
      initialize: state.initialize,
      clearAuthError: state.clearAuthError,
      signIn: state.signIn,
      signUp: state.signUp,
      signOut: state.signOut,
    })),
  );

  useEffect(() => {
    void authState.initialize();
  }, [authState.initialize]);

  return authState;
};
