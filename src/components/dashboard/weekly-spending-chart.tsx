"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppCard } from "@/components/shared/app-card";
import { formatCurrency } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";

export function WeeklySpendingChart() {
  const {
    metrics: { weeklySpending },
  } = useFinanceData();

  const totalWeekSpending = weeklySpending.reduce((total, item) => total + item.value, 0);

  return (
    <AppCard
      title="Gasto semanal"
      subtitle={formatCurrency(totalWeekSpending)}
      className="mt-5"
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklySpending} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16F275" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#16F275" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="dayLabel" tickLine={false} axisLine={false} tick={{ fill: "#8EA9C4" }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#8EA9C4" }}
              tickFormatter={(value) => `R$${value}`}
            />
            <Tooltip
              cursor={{ stroke: "rgba(22,242,117,0.5)", strokeDasharray: "4 4" }}
              formatter={(value) => formatCurrency(Number(value ?? 0))}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #2f4d6b",
                background: "#152739",
                color: "#d5e8ff",
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#16F275"
              strokeWidth={3}
              fill="url(#spendingGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </AppCard>
  );
}
