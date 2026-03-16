"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ActionButton } from "@/components/shared/action-button";
import { SelectField, TextAreaField, TextField } from "@/components/shared/form-controls";
import { entryCategories } from "@/lib/constants";
import { dateForInput } from "@/lib/formatters";
import { transactionSchema, TransactionFormValues } from "@/lib/validation";
import { CapitalEntry } from "@/types/finance";

type TransactionFormProps = {
  initialData?: CapitalEntry;
  onSubmit: (values: TransactionFormValues) => void | Promise<void>;
  onCancel?: () => void;
};

export function TransactionForm({ initialData, onSubmit, onCancel }: TransactionFormProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      title: "",
      category: "Mercado",
      amount: 0,
      transactionDate: format(new Date(), "yyyy-MM-dd"),
      notes: "",
      recurring: false,
    },
  });

  useEffect(() => {
    if (!initialData) {
      return;
    }

    reset({
      type: initialData.type,
      title: initialData.title,
      category: initialData.category,
      amount: initialData.amount,
      transactionDate: dateForInput(initialData.transactionDate),
      notes: initialData.notes,
      recurring: initialData.recurring,
    });
  }, [initialData, reset]);

  const typeValue = useWatch({
    control,
    name: "type",
  });

  return (
    <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
      <SelectField label="Tipo de lancamento" error={errors.type?.message} {...register("type")}>
        <option value="income">Entrada de capital</option>
        <option value="expense">Saida</option>
      </SelectField>

      <TextField
        label="Titulo"
        placeholder="Ex: Salario principal"
        error={errors.title?.message}
        {...register("title")}
      />

      <SelectField label="Categoria" error={errors.category?.message} {...register("category")}>
        {entryCategories.map((category) => (
          <option value={category} key={category}>
            {category}
          </option>
        ))}
      </SelectField>

      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Valor"
          type="number"
          step="0.01"
          min={0}
          error={errors.amount?.message}
          {...register("amount", { valueAsNumber: true })}
        />
        <TextField
          label="Data"
          type="date"
          error={errors.transactionDate?.message}
          {...register("transactionDate")}
        />
      </div>

      <TextAreaField
        label="Descricao"
        placeholder="Detalhes opcionais"
        error={errors.notes?.message}
        {...register("notes")}
      />

      <label className="flex items-center justify-between rounded-xl border border-[#2d4661] bg-[#152537] px-3 py-2 text-sm text-[#b7cce0]">
        <span>Recorrente mensal</span>
        <input type="checkbox" className="h-4 w-4 accent-[#16F275]" {...register("recurring")} />
      </label>

      <div className="flex gap-2 pt-2">
        <ActionButton type="submit" className="flex-1" disabled={isSubmitting}>
          {initialData ? "Salvar alteracoes" : `Adicionar ${typeValue === "income" ? "entrada" : "saida"}`}
        </ActionButton>
        {onCancel && (
          <ActionButton variant="ghost" onClick={onCancel} className="px-5">
            Cancelar
          </ActionButton>
        )}
      </div>
    </form>
  );
}
