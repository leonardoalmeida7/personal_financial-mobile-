"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { ActionButton } from "@/components/shared/action-button";
import { AppCard } from "@/components/shared/app-card";
import { SelectField, TextField } from "@/components/shared/form-controls";
import { formatCurrency } from "@/lib/formatters";
import { useAuth } from "@/lib/use-auth";
import { useFinanceData } from "@/lib/use-finance-data";
import {
  BudgetTargetFormValues,
  budgetTargetSchema,
  ProfileFormValues,
  profileSchema,
} from "@/lib/validation";

export function ProfileView() {
  const { signOut, isLoading: authLoading } = useAuth();

  const {
    user,
    budgetTargets,
    isSyncing,
    metrics: { monthlySummary },
    actions: { updateUser, upsertBudgetTarget, resetToSeedData },
  } = useFinanceData();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
      email: user.email,
      monthlyIncome: user.monthlyIncome,
      monthlyFixedCosts: user.monthlyFixedCosts,
      monthlySavingsTarget: user.monthlySavingsTarget,
    },
  });

  useEffect(() => {
    profileForm.reset({
      fullName: user.fullName,
      email: user.email,
      monthlyIncome: user.monthlyIncome,
      monthlyFixedCosts: user.monthlyFixedCosts,
      monthlySavingsTarget: user.monthlySavingsTarget,
    });
  }, [profileForm, user]);

  const budgetForm = useForm<BudgetTargetFormValues>({
    resolver: zodResolver(budgetTargetSchema),
    defaultValues: {
      category: budgetTargets[0]?.category ?? "Mercado",
      monthlyLimit: budgetTargets[0]?.monthlyLimit ?? 0,
    },
  });

  const submitProfile = async (values: ProfileFormValues) => {
    await updateUser(values);
  };

  const submitBudget = async (values: BudgetTargetFormValues) => {
    await upsertBudgetTarget(values);
    budgetForm.reset({
      category: values.category,
      monthlyLimit: values.monthlyLimit,
    });
  };

  return (
    <section className="space-y-5">
      <AppCard title="Sessao do usuario" subtitle="Defina renda mensal, custos fixos e meta de economia">
        <form className="space-y-3" onSubmit={profileForm.handleSubmit(submitProfile)}>
          <TextField
            label="Nome completo"
            error={profileForm.formState.errors.fullName?.message}
            {...profileForm.register("fullName")}
          />
          <TextField
            label="Email"
            type="email"
            error={profileForm.formState.errors.email?.message}
            {...profileForm.register("email")}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              label="Renda mensal"
              type="number"
              min={0}
              step="0.01"
              error={profileForm.formState.errors.monthlyIncome?.message}
              {...profileForm.register("monthlyIncome", { valueAsNumber: true })}
            />
            <TextField
              label="Custos fixos mensais"
              type="number"
              min={0}
              step="0.01"
              error={profileForm.formState.errors.monthlyFixedCosts?.message}
              {...profileForm.register("monthlyFixedCosts", { valueAsNumber: true })}
            />
          </div>

          <TextField
            label="Meta de reserva mensal"
            type="number"
            min={0}
            step="0.01"
            error={profileForm.formState.errors.monthlySavingsTarget?.message}
            {...profileForm.register("monthlySavingsTarget", { valueAsNumber: true })}
          />

          <ActionButton type="submit" className="w-full">
            Salvar perfil financeiro
          </ActionButton>
        </form>
      </AppCard>

      <AppCard title="Limites de orcamento" subtitle="Atualize metas por categoria para a previsao">
        <form className="space-y-3" onSubmit={budgetForm.handleSubmit(submitBudget)}>
          <SelectField
            label="Categoria"
            error={budgetForm.formState.errors.category?.message}
            {...budgetForm.register("category")}
          >
            <option value="Mercado">Mercado</option>
            <option value="Transporte">Transporte</option>
            <option value="Moradia">Moradia</option>
            <option value="Lazer">Lazer</option>
            <option value="Saude">Saude</option>
            <option value="Educacao">Educacao</option>
            <option value="Outros">Outros</option>
          </SelectField>

          <TextField
            label="Limite mensal"
            type="number"
            min={1}
            step="0.01"
            error={budgetForm.formState.errors.monthlyLimit?.message}
            {...budgetForm.register("monthlyLimit", { valueAsNumber: true })}
          />

          <ActionButton type="submit" className="w-full" variant="secondary">
            Salvar limite
          </ActionButton>
        </form>

        <ul className="mt-4 space-y-2">
          {budgetTargets.map((target) => (
            <li
              key={target.category}
              className="flex items-center justify-between rounded-xl border border-[#2f4865] bg-[#15263a] px-3 py-2 text-sm"
            >
              <span className="text-[#bcd1e6]">{target.category}</span>
              <span className="font-semibold text-[#16F275]">{formatCurrency(target.monthlyLimit)}</span>
            </li>
          ))}
        </ul>
      </AppCard>

      <AppCard title="Resumo rapido" subtitle="Visao instantanea da saude financeira atual">
        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-[#9db8d2]">
            <dt>Entrada no mes</dt>
            <dd className="font-semibold text-[#16F275]">{formatCurrency(monthlySummary.income)}</dd>
          </div>
          <div className="flex items-center justify-between text-[#9db8d2]">
            <dt>Saida no mes</dt>
            <dd className="font-semibold text-[#F29CB5]">{formatCurrency(monthlySummary.expenses)}</dd>
          </div>
          <div className="flex items-center justify-between text-[#d8e9fb]">
            <dt>Saldo mensal</dt>
            <dd className="text-lg font-bold">{formatCurrency(monthlySummary.net)}</dd>
          </div>
        </dl>

        <ActionButton
          variant="ghost"
          className="mt-4 w-full"
          disabled={isSyncing || authLoading}
          onClick={() => {
            void resetToSeedData();
          }}
        >
          Restaurar dados de exemplo
        </ActionButton>

        <ActionButton
          variant="danger"
          className="mt-2 w-full"
          disabled={isSyncing || authLoading}
          onClick={() => {
            void signOut();
          }}
        >
          Encerrar sessao
        </ActionButton>
      </AppCard>
    </section>
  );
}
