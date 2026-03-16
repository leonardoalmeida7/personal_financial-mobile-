import { BudgetCategoryTarget } from "@/types/finance";

export const appPalette = {
  pink: "#F24171",
  navy: "#212E40",
  neon: "#16F275",
  green: "#12A652",
  deep: "#13261B",
};

export const entryCategories = [
  "Salario",
  "Freelance",
  "Investimentos",
  "Mercado",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saude",
  "Educacao",
  "Outros",
] as const;

export const debtCategories = [
  "Cartao de credito",
  "Emprestimo",
  "Moradia",
  "Transporte",
  "Saude",
  "Educacao",
  "Outros",
] as const;

export const defaultBudgetTargets: BudgetCategoryTarget[] = [
  { category: "Mercado", monthlyLimit: 1200 },
  { category: "Transporte", monthlyLimit: 500 },
  { category: "Moradia", monthlyLimit: 2500 },
  { category: "Lazer", monthlyLimit: 700 },
];

export const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});
