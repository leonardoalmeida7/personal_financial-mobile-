"use client";

import { useEffect, useMemo } from "react";

import {
  buildBudgetHealth,
  buildForecast,
  buildUpcomingEvents,
  getCurrentBalance,
  getMonthlySummary,
  getOutstandingDebtTotal,
  getWeeklySpendingSeries,
} from "@/lib/finance-calculations";
import { useAuth } from "@/lib/use-auth";
import { useFinanceStore } from "@/store/finance-store";

export const useFinanceData = () => {
  const { user: authUser, isLoading: authLoading } = useAuth();

  const {
    initialize,
    clearData,
    hasHydrated,
    isSyncing,
    syncError,
    user,
    entries,
    debts,
    budgetTargets,
    addEntry,
    updateEntry,
    deleteEntry,
    addDebt,
    updateDebt,
    deleteDebt,
    updateUser,
    upsertBudgetTarget,
    resetToSeedData,
  } = useFinanceStore();

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!authUser) {
      clearData();
      return;
    }

    void initialize({
      userId: authUser.id,
      userEmail: authUser.email ?? null,
      fullName:
        typeof authUser.user_metadata?.full_name === "string"
          ? authUser.user_metadata.full_name
          : null,
    });
  }, [authLoading, authUser, clearData, initialize]);

  const metrics = useMemo(() => {
    const currentBalance = getCurrentBalance(entries);
    const monthlySummary = getMonthlySummary(entries);
    const weeklySpending = getWeeklySpendingSeries(entries);
    const outstandingDebtTotal = getOutstandingDebtTotal(debts);
    const budgetHealth = buildBudgetHealth(entries, budgetTargets);
    const forecast = buildForecast(user, entries, debts, 6);
    const upcomingEvents = buildUpcomingEvents(debts, 8);

    return {
      currentBalance,
      monthlySummary,
      weeklySpending,
      outstandingDebtTotal,
      budgetHealth,
      forecast,
      upcomingEvents,
    };
  }, [entries, debts, budgetTargets, user]);

  return {
    hasHydrated,
    isSyncing,
    syncError,
    authUser,
    user,
    entries,
    debts,
    budgetTargets,
    metrics,
    actions: {
      addEntry,
      updateEntry,
      deleteEntry,
      addDebt,
      updateDebt,
      deleteDebt,
      updateUser,
      upsertBudgetTarget,
      resetToSeedData,
    },
  };
};
