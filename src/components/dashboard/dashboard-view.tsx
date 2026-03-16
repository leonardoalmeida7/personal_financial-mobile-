"use client";

import Link from "next/link";
import { Plus, TrendingUp, WalletCards } from "lucide-react";

import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { WeeklySpendingChart } from "@/components/dashboard/weekly-spending-chart";

export function DashboardView() {
  return (
    <>
      <SummaryCards />

      <section className="mt-5 grid grid-cols-3 gap-3">
        <Link
          href="/transacoes"
          className="rounded-2xl border border-[#2c4260] bg-[#16F275] px-3 py-4 text-center text-sm font-semibold text-[#13261B] shadow-[0_12px_28px_rgba(22,242,117,0.35)]"
        >
          <Plus className="mx-auto mb-1 h-4 w-4" />
          Nova entrada
        </Link>
        <Link
          href="/dividas"
          className="rounded-2xl border border-[#2c4260] bg-[#1b3046] px-3 py-4 text-center text-sm font-semibold text-[#d7e8fa]"
        >
          <WalletCards className="mx-auto mb-1 h-4 w-4" />
          Dividas
        </Link>
        <Link
          href="/planejamento"
          className="rounded-2xl border border-[#2c4260] bg-[#1b3046] px-3 py-4 text-center text-sm font-semibold text-[#d7e8fa]"
        >
          <TrendingUp className="mx-auto mb-1 h-4 w-4" />
          Previsao
        </Link>
      </section>

      <WeeklySpendingChart />
      <RecentTransactions />
    </>
  );
}
