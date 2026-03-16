"use client";

import { useMemo, useState } from "react";
import { PencilLine, Trash2 } from "lucide-react";

import { AppCard } from "@/components/shared/app-card";
import { ActionButton } from "@/components/shared/action-button";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useFinanceData } from "@/lib/use-finance-data";
import { TransactionFormValues } from "@/lib/validation";

export function TransactionsView() {
  const {
    entries,
    actions: { addEntry, updateEntry, deleteEntry },
  } = useFinanceData();

  const [editingId, setEditingId] = useState<string | null>(null);

  const editingEntry = useMemo(
    () => entries.find((entry) => entry.id === editingId),
    [editingId, entries]
  );

  const sortedEntries = useMemo(
    () =>
      [...entries].sort(
        (a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
      ),
    [entries]
  );

  const handleSubmit = async (values: TransactionFormValues) => {
    const payload = {
      ...values,
      notes: values.notes ?? "",
    };

    if (editingEntry) {
      await updateEntry(editingEntry.id, payload);
      setEditingId(null);
      return;
    }

    await addEntry(payload);
  };

  return (
    <section className="space-y-5">
      <AppCard
        title={editingEntry ? "Editar transacao" : "Nova transacao"}
        subtitle="Crie entradas de capital e saidas com sincronizacao no Supabase"
      >
        <TransactionForm
          initialData={editingEntry}
          onSubmit={handleSubmit}
          onCancel={editingEntry ? () => setEditingId(null) : undefined}
        />
      </AppCard>

      <AppCard title="Historico" subtitle={`${sortedEntries.length} lancamentos registrados`}>
        <ul className="space-y-3">
          {sortedEntries.map((entry) => {
            const isIncome = entry.type === "income";

            return (
              <li
                key={entry.id}
                className="rounded-2xl border border-[#304860] bg-[#15263a] px-4 py-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#e8f3ff]">{entry.title}</p>
                    <p className="text-sm text-[#88a1bc]">
                      {entry.category} • {formatDate(entry.transactionDate)}
                    </p>
                  </div>
                  <p className={`text-lg font-bold ${isIncome ? "text-[#16F275]" : "text-[#F24171]"}`}>
                    {isIncome ? "+" : "-"}
                    {formatCurrency(entry.amount)}
                  </p>
                </div>

                <div className="mt-3 flex gap-2">
                  <ActionButton variant="secondary" onClick={() => setEditingId(entry.id)}>
                    <PencilLine className="mr-1 inline h-4 w-4" />
                    Editar
                  </ActionButton>
                  <ActionButton
                    variant="danger"
                    onClick={() => {
                      void deleteEntry(entry.id);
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
