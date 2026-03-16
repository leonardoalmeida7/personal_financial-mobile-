import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  title: z.string().min(2, "Informe um titulo com pelo menos 2 caracteres."),
  category: z.string().min(2, "Informe uma categoria."),
  amount: z.number().positive("Informe um valor maior que zero."),
  transactionDate: z.string().min(1, "Informe a data da transacao."),
  notes: z.string().max(180, "Use no maximo 180 caracteres.").optional(),
  recurring: z.boolean(),
});

export const debtSchema = z
  .object({
    title: z.string().min(2, "Informe um titulo valido."),
    category: z.string().min(2, "Informe a categoria da divida."),
    amount: z.number().positive("Informe um valor maior que zero."),
    debtType: z.enum(["fixed", "installment"]),
    installments: z.number().nullable(),
    dueDate: z.string().min(1, "Informe a data de vencimento."),
    description: z.string().min(4, "Adicione uma descricao breve da divida."),
  })
  .superRefine((value, ctx) => {
    if (value.debtType === "installment") {
      if (value.installments == null || value.installments < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["installments"],
          message: "Para parcelamento informe no minimo 2 parcelas.",
        });
      }
    }
  });

export const profileSchema = z.object({
  fullName: z.string().min(3, "Informe o nome completo."),
  email: z.string().email(" invalido."),
  monthlyIncome: z.number().nonnegative("Nao pode ser negativo."),
  monthlyFixedCosts: z.number().nonnegative("Nao pode ser negativo."),
  monthlySavingsTarget: z.number().nonnegative("Nao pode ser negativo."),
});

export const budgetTargetSchema = z.object({
  category: z.string().min(2, "Informe uma categoria."),
  monthlyLimit: z.number().positive("Use um limite maior que zero."),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;
export type DebtFormValues = z.infer<typeof debtSchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
export type BudgetTargetFormValues = z.infer<typeof budgetTargetSchema>;
