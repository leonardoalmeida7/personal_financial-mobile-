export type EntryType = "income" | "expense";

export type DebtType = "fixed" | "installment";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  monthlyIncome: number;
  monthlyFixedCosts: number;
  monthlySavingsTarget: number;
  preferredCurrency: "BRL";
  updatedAt: string;
}

export interface CapitalEntry {
  id: string;
  type: EntryType;
  title: string;
  category: string;
  amount: number;
  transactionDate: string;
  notes: string;
  recurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Debt {
  id: string;
  title: string;
  category: string;
  amount: number;
  debtType: DebtType;
  installments: number | null;
  paidInstallments: number;
  dueDate: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategoryTarget {
  category: string;
  monthlyLimit: number;
}

export interface ForecastPoint {
  monthLabel: string;
  income: number;
  expenses: number;
  projectedBalance: number;
}

export interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: EntryType;
  description: string;
}

export interface FinanceSnapshot {
  user: UserProfile;
  entries: CapitalEntry[];
  debts: Debt[];
  budgetTargets: BudgetCategoryTarget[];
}
