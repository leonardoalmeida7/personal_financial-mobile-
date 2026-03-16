"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ActionButton } from "@/components/shared/action-button";
import { SelectField, TextAreaField, TextField } from "@/components/shared/form-controls";
import { debtCategories } from "@/lib/constants";
import { dateForInput } from "@/lib/formatters";
import { DebtFormValues, debtSchema } from "@/lib/validation";
import { Debt } from "@/types/finance";

type DebtFormProps = {
  initialData?: Debt;
  onSubmit: (values: DebtFormValues) => void | Promise<void>;
  onCancel?: () => void;
};

export function DebtForm({ initialData, onSubmit, onCancel }: DebtFormProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DebtFormValues>({
    resolver: zodResolver(debtSchema),
    defaultValues: {
      title: "",
      category: "Cartao de credito",
      amount: 0,
      debtType: "fixed",
      installments: null,
      dueDate: format(new Date(), "yyyy-MM-dd"),
      description: "",
    },
  });

  useEffect(() => {
    if (!initialData) {
      return;
    }

    reset({
      title: initialData.title,
      category: initialData.category,
      amount: initialData.amount,
      debtType: initialData.debtType,
      installments: initialData.installments,
      dueDate: dateForInput(initialData.dueDate),
      description: initialData.description,
    });
  }, [initialData, reset]);

  const debtType = useWatch({
    control,
    name: "debtType",
  });

  useEffect(() => {
    if (debtType === "fixed") {
      setValue("installments", null);
    }
  }, [debtType, setValue]);

  return (
    <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        label="Titulo da divida"
        placeholder="Ex: Cartao Nubank"
        error={errors.title?.message}
        {...register("title")}
      />

      <SelectField label="Categoria" error={errors.category?.message} {...register("category")}>
        {debtCategories.map((category) => (
          <option value={category} key={category}>
            {category}
          </option>
        ))}
      </SelectField>

      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Valor total"
          type="number"
          step="0.01"
          min={0}
          error={errors.amount?.message}
          {...register("amount", { valueAsNumber: true })}
        />
        <TextField
          label="Vencimento"
          type="date"
          error={errors.dueDate?.message}
          {...register("dueDate")}
        />
      </div>

      <SelectField label="Tipo de divida" error={errors.debtType?.message} {...register("debtType")}>
        <option value="fixed">Divida fixa</option>
        <option value="installment">Divida parcelada</option>
      </SelectField>

      {debtType === "installment" && (
        <TextField
          label="Quantidade de parcelas"
          type="number"
          min={2}
          error={errors.installments?.message}
          {...register("installments", { valueAsNumber: true })}
        />
      )}

      <TextAreaField
        label="Descricao"
        placeholder="Detalhes da obrigacao"
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="flex gap-2 pt-2">
        <ActionButton type="submit" className="flex-1" disabled={isSubmitting}>
          {initialData ? "Salvar alteracoes" : "Adicionar divida"}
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
