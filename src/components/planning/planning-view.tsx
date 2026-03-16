"use client";

import { CalendarClock, TrendingDown, TrendingUp } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AppCard } from "@/components/shared/app-card";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";

export function PlanningView() {
  const {
    metrics: { budgetHealth, upcomingEvents, forecast },
  } = useFinanceData();

  const nextMonthProjection = forecast[0];

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <AppCard title="Entrada esperada" className="h-full" rightSlot={<TrendingUp className="text-[#16F275]" />}>
          <p className="text-2xl font-bold text-[#e8f4ff]">{formatCurrency(nextMonthProjection?.income ?? 0)}</p>
          <p className="mt-2 text-[#16F275]">Fluxo positivo estimado</p>
        </AppCard>

        <AppCard title="Contas totais" className="h-full" rightSlot={<TrendingDown className="text-[#F24171]" />}>
          <p className="text-2xl font-bold text-[#e8f4ff]">
            {formatCurrency(nextMonthProjection?.expenses ?? 0)}
          </p>
          <p className="mt-2 text-[#F29CB5]">Compromissos previstos</p>
        </AppCard>
      </div>

      <AppCard title="Saude do orcamento" subtitle="Acompanhe limites por categoria">
        <div className="space-y-4">
          {budgetHealth.map((item) => (
            <div key={item.category}>
              <div className="mb-1 flex items-center justify-between text-sm text-[#c9deef]">
                <span>{item.category}</span>
                <span>
                  {formatCurrency(item.spent)} / {formatCurrency(item.limit)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#1f354d]">
                <div
                  className="h-2.5 rounded-full bg-gradient-to-r from-[#12A652] to-[#16F275]"
                  style={{ width: `${Math.min(item.usagePercent, 100)}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-[#8faac5]">{formatCurrency(item.remaining)} restantes</p>
            </div>
          ))}
        </div>
      </AppCard>

      <AppCard title="Previsao de saldo" subtitle="Projecao para os proximos 6 meses">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecast}>
              <XAxis dataKey="monthLabel" tickLine={false} axisLine={false} tick={{ fill: "#8EA9C4" }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#8EA9C4" }}
                tickFormatter={(value) => `R$${Math.round(value)}`}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #2f4d6b",
                  background: "#152739",
                  color: "#d5e8ff",
                }}
              />
              <Line
                type="monotone"
                dataKey="projectedBalance"
                stroke="#16F275"
                strokeWidth={3}
                dot={{ fill: "#16F275", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </AppCard>

      <AppCard title="Agenda futura" subtitle="Vencimentos mais proximos" rightSlot={<CalendarClock />}>
        <ul className="space-y-3">
          {upcomingEvents.map((event) => (
            <li key={event.id} className="rounded-2xl border border-[#304860] bg-[#15263a] px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#16F275]">
                    {formatDate(event.date)}
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#e9f5ff]">{event.title}</p>
                  <p className="text-sm text-[#8ea9c4]">{event.description}</p>
                </div>
                <p className="text-3xl font-extrabold text-[#F24171]">-{formatCurrency(event.amount)}</p>
              </div>
            </li>
          ))}
        </ul>
      </AppCard>
    </section>
  );
}
