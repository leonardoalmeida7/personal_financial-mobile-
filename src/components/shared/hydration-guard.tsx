"use client";

import { ReactNode } from "react";

import { useFinanceData } from "@/lib/use-finance-data";

type HydrationGuardProps = {
  children: ReactNode;
};

export function HydrationGuard({ children }: HydrationGuardProps) {
  const { hasHydrated } = useFinanceData();

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <p className="rounded-2xl border border-[#30455f] bg-[#16253a] px-5 py-3 text-sm text-[#9bb1c7]">
          Carregando dados financeiros...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
