"use client";

import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";

import { AppCard } from "@/components/shared/app-card";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";

export function RecentTransactions() {
  const { entries } = useFinanceData();

  const recentItems = [...entries]
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 4);

  return (
    <AppCard title="Transacoes recentes" className="mt-5">
      <ul className="space-y-3">
        {recentItems.map((item) => {
          const isIncome = item.type === "income";
          const Icon = isIncome ? ArrowUpCircle : ArrowDownCircle;

          return (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-[#2d4561] bg-[#172739] px-3 py-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isIncome ? "bg-[#16F275]/15 text-[#16F275]" : "bg-[#F24171]/15 text-[#F24171]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-[#ecf4ff]">{item.title}</p>
                  <p className="text-sm text-[#89a0bb]">{formatDate(item.transactionDate)}</p>
                </div>
              </div>
              <p className={`text-xl font-bold ${isIncome ? "text-[#16F275]" : "text-[#F24171]"}`}>
                {isIncome ? "+" : "-"}
                {formatCurrency(item.amount)}
              </p>
            </li>
          );
        })}
      </ul>
    </AppCard>
  );
}
