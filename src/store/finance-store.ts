import { create } from "zustand";

import { createId, nowAsIso } from "@/lib/formatters";
import { defaultBudgetTargets } from "@/lib/constants";
import {
  buildSeedSnapshotForUser,
  createDebtInDatabase,
  createEntryInDatabase,
  deleteDebtInDatabase,
  deleteEntryInDatabase,
  fetchFinanceSnapshot,
  replaceFinanceSnapshotInDatabase,
  toSupabaseErrorMessage,
  updateDebtInDatabase,
  updateEntryInDatabase,
  upsertBudgetTargetInDatabase,
  upsertUserProfileInDatabase,
} from "@/lib/supabase-finance-repository";
import {
  BudgetCategoryTarget,
  CapitalEntry,
  Debt,
  FinanceSnapshot,
  UserProfile,
} from "@/types/finance";

type AuthUserContext = {
  userId: string;
  userEmail?: string | null;
  fullName?: string | null;
};

const buildFallbackSnapshot = (): FinanceSnapshot => ({
  user: {
    id: "",
    fullName: "",
    email: "",
    monthlyIncome: 0,
    monthlyFixedCosts: 0,
    monthlySavingsTarget: 0,
    preferredCurrency: "BRL",
    updatedAt: "",
  },
  entries: [],
  debts: [],
  budgetTargets: defaultBudgetTargets,
});

const fallbackSnapshot = buildFallbackSnapshot();

type NewEntryInput = Omit<CapitalEntry, "id" | "createdAt" | "updatedAt">;
type NewDebtInput = Omit<Debt, "id" | "createdAt" | "updatedAt" | "paidInstallments">;

type FinanceStore = {
  activeUserId: string | null;
  user: UserProfile;
  entries: CapitalEntry[];
  debts: Debt[];
  budgetTargets: BudgetCategoryTarget[];
  hasHydrated: boolean;
  isSyncing: boolean;
  syncError: string | null;
  initialize: (input: AuthUserContext) => Promise<void>;
  clearData: () => void;
  setHydrated: (hydrated: boolean) => void;
  loadSnapshot: (snapshot: FinanceSnapshot) => void;
  resetToSeedData: () => Promise<void>;
  updateUser: (input: Partial<Omit<UserProfile, "id" | "preferredCurrency">>) => Promise<void>;
  upsertBudgetTarget: (input: BudgetCategoryTarget) => Promise<void>;
  addEntry: (input: NewEntryInput) => Promise<void>;
  updateEntry: (entryId: string, input: Partial<NewEntryInput>) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
  addDebt: (input: NewDebtInput) => Promise<void>;
  updateDebt: (
    debtId: string,
    input: Partial<NewDebtInput & { paidInstallments: number }>
  ) => Promise<void>;
  deleteDebt: (debtId: string) => Promise<void>;
};

export const useFinanceStore = create<FinanceStore>()((set, get) => ({
  activeUserId: null,
  user: fallbackSnapshot.user,
  entries: fallbackSnapshot.entries,
  debts: fallbackSnapshot.debts,
  budgetTargets: fallbackSnapshot.budgetTargets,
  hasHydrated: false,
  isSyncing: false,
  syncError: null,
  initialize: async (input) => {
    if (!input.userId) {
      return;
    }

    if ((get().hasHydrated || get().isSyncing) && get().activeUserId === input.userId) {
      return;
    }

    set({
      activeUserId: input.userId,
      isSyncing: true,
      hasHydrated: false,
      syncError: null,
    });

    try {
      const snapshot = await fetchFinanceSnapshot(input);

      set({
        activeUserId: input.userId,
        user: snapshot.user,
        entries: snapshot.entries,
        debts: snapshot.debts,
        budgetTargets: snapshot.budgetTargets,
        hasHydrated: true,
        isSyncing: false,
        syncError: null,
      });
    } catch (error) {
      console.error("Nao foi possivel sincronizar dados com o Supabase.", error);

      set({
        hasHydrated: true,
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Falha na sincronizacao com Supabase."),
      });
    }
  },
  clearData: () => {
    const cleanSnapshot = buildFallbackSnapshot();

    set({
      activeUserId: null,
      user: cleanSnapshot.user,
      entries: cleanSnapshot.entries,
      debts: cleanSnapshot.debts,
      budgetTargets: cleanSnapshot.budgetTargets,
      hasHydrated: false,
      isSyncing: false,
      syncError: null,
    });
  },
  setHydrated: (hydrated) => set({ hasHydrated: hydrated }),
  loadSnapshot: (snapshot) =>
    set({
      user: snapshot.user,
      entries: snapshot.entries,
      debts: snapshot.debts,
      budgetTargets: snapshot.budgetTargets,
    }),
  resetToSeedData: async () => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para restaurar os dados.",
      });

      return;
    }

    const freshSeed = buildSeedSnapshotForUser({
      userId: activeUserId,
      userEmail: get().user.email,
      fullName: get().user.fullName,
    });

    set({ isSyncing: true, syncError: null });

    try {
      await replaceFinanceSnapshotInDatabase(activeUserId, freshSeed);

      set({
        activeUserId,
        user: freshSeed.user,
        entries: freshSeed.entries,
        debts: freshSeed.debts,
        budgetTargets: freshSeed.budgetTargets,
        isSyncing: false,
      });
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel restaurar os dados de exemplo."),
      });
    }
  },
  updateUser: async (input) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para atualizar o perfil.",
      });

      return;
    }

    const currentUser = get().user;
    const nextUser: UserProfile = {
      ...currentUser,
      ...input,
      id: activeUserId,
      updatedAt: nowAsIso(),
    };

    set({ isSyncing: true, syncError: null });

    try {
      const persistedUser = await upsertUserProfileInDatabase(activeUserId, nextUser);

      set({
        user: persistedUser,
        isSyncing: false,
      });
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel atualizar o perfil."),
      });
    }
  },
  upsertBudgetTarget: async (input) => {
    const existingTarget = get().budgetTargets.find(
      (budget) => budget.category.toLowerCase() === input.category.toLowerCase()
    );

    const normalizedTarget: BudgetCategoryTarget = {
      category: existingTarget?.category ?? input.category,
      monthlyLimit: input.monthlyLimit,
    };

    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para atualizar metas.",
      });

      return;
    }

    set({ isSyncing: true, syncError: null });

    try {
      const persistedTarget = await upsertBudgetTargetInDatabase(
        activeUserId,
        normalizedTarget,
        existingTarget?.category
      );

      set((state) => {
        const exists = state.budgetTargets.some(
          (budget) => budget.category.toLowerCase() === persistedTarget.category.toLowerCase()
        );

        if (!exists) {
          return {
            budgetTargets: [...state.budgetTargets, persistedTarget],
            isSyncing: false,
          };
        }

        return {
          budgetTargets: state.budgetTargets.map((budget) =>
            budget.category.toLowerCase() === persistedTarget.category.toLowerCase()
              ? persistedTarget
              : budget
          ),
          isSyncing: false,
        };
      });
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel atualizar o limite de orcamento."),
      });
    }
  },
  addEntry: async (input) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para criar transacao.",
      });

      return;
    }

    const newEntry: CapitalEntry = {
      id: createId(),
      ...input,
      createdAt: nowAsIso(),
      updatedAt: nowAsIso(),
    };

    set({ isSyncing: true, syncError: null });

    try {
      const persistedEntry = await createEntryInDatabase(activeUserId, newEntry);

      set((state) => ({
        entries: [persistedEntry, ...state.entries],
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel criar a transacao."),
      });
    }
  },
  updateEntry: async (entryId, input) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para atualizar transacao.",
      });

      return;
    }

    set({ isSyncing: true, syncError: null });

    try {
      const persistedEntry = await updateEntryInDatabase(activeUserId, entryId, input);

      set((state) => ({
        entries: state.entries.map((entry) => (entry.id === entryId ? persistedEntry : entry)),
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel atualizar a transacao."),
      });
    }
  },
  deleteEntry: async (entryId) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para excluir transacao.",
      });

      return;
    }

    set({ isSyncing: true, syncError: null });

    try {
      await deleteEntryInDatabase(activeUserId, entryId);

      set((state) => ({
        entries: state.entries.filter((entry) => entry.id !== entryId),
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel excluir a transacao."),
      });
    }
  },
  addDebt: async (input) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para criar divida.",
      });

      return;
    }

    const newDebt: Debt = {
      id: createId(),
      ...input,
      paidInstallments: 0,
      createdAt: nowAsIso(),
      updatedAt: nowAsIso(),
    };

    set({ isSyncing: true, syncError: null });

    try {
      const persistedDebt = await createDebtInDatabase(activeUserId, newDebt);

      set((state) => ({
        debts: [persistedDebt, ...state.debts],
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel criar a divida."),
      });
    }
  },
  updateDebt: async (debtId, input) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para atualizar divida.",
      });

      return;
    }

    set({ isSyncing: true, syncError: null });

    try {
      const persistedDebt = await updateDebtInDatabase(activeUserId, debtId, input);

      set((state) => ({
        debts: state.debts.map((debt) => (debt.id === debtId ? persistedDebt : debt)),
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel atualizar a divida."),
      });
    }
  },
  deleteDebt: async (debtId) => {
    const activeUserId = get().activeUserId;

    if (!activeUserId) {
      set({
        syncError: "Usuario nao autenticado para excluir divida.",
      });

      return;
    }

    set({ isSyncing: true, syncError: null });

    try {
      await deleteDebtInDatabase(activeUserId, debtId);

      set((state) => ({
        debts: state.debts.filter((debt) => debt.id !== debtId),
        isSyncing: false,
      }));
    } catch (error) {
      set({
        isSyncing: false,
        syncError: toSupabaseErrorMessage(error, "Nao foi possivel excluir a divida."),
      });
    }
  },
}));
