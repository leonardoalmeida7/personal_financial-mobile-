import { User } from "@supabase/supabase-js";
import { create } from "zustand";

import { supabase } from "@/lib/supabaseClient";

type SignInInput = {
  email: string;
  password: string;
};

type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
};

type AuthActionResult = {
  ok: boolean;
  errorMessage?: string;
  needsEmailConfirmation?: boolean;
};

type AuthStore = {
  user: User | null;
  isLoading: boolean;
  initialized: boolean;
  authError: string | null;
  initialize: () => Promise<void>;
  clearAuthError: () => void;
  signIn: (input: SignInInput) => Promise<AuthActionResult>;
  signUp: (input: SignUpInput) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
};

let authListenerUnsubscribe: (() => void) | null = null;
let authInitializationPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthStore>()((set, get) => ({
  user: null,
  isLoading: true,
  initialized: false,
  authError: null,
  initialize: async () => {
    if (get().initialized) {
      return;
    }

    if (authInitializationPromise) {
      await authInitializationPromise;
      return;
    }

    authInitializationPromise = (async () => {
      set({ isLoading: true, authError: null });

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        set({
          user: null,
          isLoading: false,
          initialized: true,
          authError: error.message,
        });

        return;
      }

      set({
        user: data.session?.user ?? null,
        isLoading: false,
        initialized: true,
        authError: null,
      });

      if (!authListenerUnsubscribe) {
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          set({
            user: session?.user ?? null,
            isLoading: false,
            initialized: true,
          });
        });

        authListenerUnsubscribe = () => subscription.unsubscribe();
      }
    })();

    try {
      await authInitializationPromise;
    } finally {
      authInitializationPromise = null;
    }
  },
  clearAuthError: () => set({ authError: null }),
  signIn: async ({ email, password }) => {
    set({ isLoading: true, authError: null });

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      set({ isLoading: false, authError: error.message });

      return {
        ok: false,
        errorMessage: error.message,
      };
    }

    set({
      user: data.user ?? null,
      isLoading: false,
      authError: null,
      initialized: true,
    });

    return { ok: true };
  },
  signUp: async ({ fullName, email, password }) => {
    set({ isLoading: true, authError: null });

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      set({ isLoading: false, authError: error.message });

      return {
        ok: false,
        errorMessage: error.message,
      };
    }

    set({
      user: data.session?.user ?? null,
      isLoading: false,
      authError: null,
      initialized: true,
    });

    return {
      ok: true,
      needsEmailConfirmation: !data.session,
    };
  },
  signOut: async () => {
    set({ isLoading: true, authError: null });

    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ isLoading: false, authError: error.message });

      return {
        ok: false,
        errorMessage: error.message,
      };
    }

    set({
      user: null,
      isLoading: false,
      authError: null,
      initialized: true,
    });

    return { ok: true };
  },
}));
