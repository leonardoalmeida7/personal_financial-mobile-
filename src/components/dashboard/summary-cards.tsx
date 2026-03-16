"use client";

import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";

import { formatCurrency } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";

export function SummaryCards() {
  const {
    metrics: { currentBalance, monthlySummary, outstandingDebtTotal },
  } = useFinanceData();

  return (
    <section className="grid grid-cols-1 gap-3">
      <article className="rounded-3xl border border-[#30435f] bg-[linear-gradient(145deg,rgba(19,38,27,0.75),rgba(33,46,64,0.9))] p-5">
        <p className="text-sm text-[#9fb4ca]">Saldo total</p>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight">{formatCurrency(currentBalance)}</h2>
        <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[rgba(22,242,117,0.14)] px-3 py-1 text-xs text-[#16F275]">
          <ArrowUpRight className="h-3.5 w-3.5" />
          Fluxo mensal: {formatCurrency(monthlySummary.net)}
        </p>
      </article>

      <div className="grid grid-cols-2 gap-3">
        <article className="rounded-3xl border border-[#2a3f5a] bg-[#182b3f]/85 p-4">
          <p className="text-sm text-[#8ea6c0]">Entradas do mes</p>
          <p className="mt-2 text-2xl font-bold text-[#16F275]">{formatCurrency(monthlySummary.income)}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-[#6fa786]">
            <ArrowUpRight className="h-3.5 w-3.5" />
            Capital recebido
          </p>
        </article>

        <article className="rounded-3xl border border-[#2a3f5a] bg-[#182b3f]/85 p-4">
          <p className="text-sm text-[#8ea6c0]">Dividas em aberto</p>
          <p className="mt-2 text-2xl font-bold text-[#F24171]">{formatCurrency(outstandingDebtTotal)}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-[#e38da5]">
            <ArrowDownRight className="h-3.5 w-3.5" />
            Compromissos futuros
          </p>
        </article>
      </div>

      <article className="flex items-center gap-3 rounded-3xl border border-[#2a3f5a] bg-[#1a3046]/80 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16F275]/15 text-[#16F275]">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#7ea0bb]">Meta de reserva mensal</p>
          <p className="text-lg font-semibold">{formatCurrency(Math.max(0, monthlySummary.net))}</p>
        </div>
      </article>
    </section>
  );
}
