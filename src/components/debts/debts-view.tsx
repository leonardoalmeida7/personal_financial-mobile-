"use client";

import { useMemo, useState } from "react";
import { CalendarClock, PencilLine, Trash2 } from "lucide-react";

import { DebtForm } from "@/components/debts/debt-form";
import { ActionButton } from "@/components/shared/action-button";
import { AppCard } from "@/components/shared/app-card";
import { getInstallmentAmount } from "@/lib/finance-calculations";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";
import { DebtFormValues } from "@/lib/validation";

export function DebtsView() {
  const {
    debts,
    actions: { addDebt, updateDebt, deleteDebt },
  } = useFinanceData();

  const [editingId, setEditingId] = useState<string | null>(null);

  const editingDebt = useMemo(() => debts.find((debt) => debt.id === editingId), [debts, editingId]);

  const sortedDebts = useMemo(
    () => [...debts].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [debts]
  );

  const handleSubmit = async (values: DebtFormValues) => {
    const payload = {
      ...values,
      installments: values.debtType === "fixed" ? null : values.installments,
    };

    if (editingDebt) {
      await updateDebt(editingDebt.id, payload);
      setEditingId(null);
      return;
    }

    await addDebt(payload);
  };

  return (
    <section className="space-y-5">
      <AppCard
        title={editingDebt ? "Editar divida" : "Nova divida"}
        subtitle="Registre titulo, categoria, valor, parcelas/fixa, vencimento e descricao"
      >
        <DebtForm
          initialData={editingDebt}
          onSubmit={handleSubmit}
          onCancel={editingDebt ? () => setEditingId(null) : undefined}
        />
      </AppCard>

      <AppCard title="Dividas registradas" subtitle={`${sortedDebts.length} compromissos ativos`}>
        <ul className="space-y-3">
          {sortedDebts.map((debt) => {
            const isInstallment = debt.debtType === "installment";
            const remainingInstallments = Math.max((debt.installments ?? 0) - debt.paidInstallments, 0);

            return (
              <li key={debt.id} className="rounded-2xl border border-[#304860] bg-[#15263a] px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#e8f3ff]">{debt.title}</p>
                    <p className="text-sm text-[#88a1bc]">{debt.category}</p>
                  </div>
                  <p className="text-lg font-bold text-[#F24171]">{formatCurrency(debt.amount)}</p>
                </div>

                <div className="mt-3 space-y-1 text-sm text-[#b6cadf]">
                  <p className="inline-flex items-center gap-1 text-[#9fb8d3]">
                    <CalendarClock className="h-4 w-4" />
                    Vencimento: {formatDate(debt.dueDate)}
                  </p>
                  <p>{debt.description}</p>
                  {isInstallment ? (
                    <p>
                      Parcelas restantes: {remainingInstallments} • Valor por parcela: {" "}
                      {formatCurrency(getInstallmentAmount(debt))}
                    </p>
                  ) : (
                    <p>Tipo: divida fixa mensal</p>
                  )}
                </div>

                <div className="mt-3 flex gap-2">
                  <ActionButton variant="secondary" onClick={() => setEditingId(debt.id)}>
                    <PencilLine className="mr-1 inline h-4 w-4" />
                    Editar
                  </ActionButton>
                  <ActionButton
                    variant="danger"
                    onClick={() => {
                      void deleteDebt(debt.id);
                    }}
                  >
                    <Trash2 className="mr-1 inline h-4 w-4" />
                    Excluir
                  </ActionButton>
                </div>
              </li>
            );
          })}
        </ul>
      </AppCard>
    </section>
  );
}
