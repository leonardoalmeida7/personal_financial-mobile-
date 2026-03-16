import { buildSeedData } from "@/lib/seed-data";
import { createId, nowAsIso } from "@/lib/formatters";
import { defaultBudgetTargets } from "@/lib/constants";
import { supabase } from "@/lib/supabaseClient";
import {
  BudgetCategoryTarget,
  CapitalEntry,
  Debt,
  FinanceSnapshot,
  UserProfile,
} from "@/types/finance";

type AuthUserSeedInput = {
  userId: string;
  userEmail?: string | null;
  fullName?: string | null;
};

type UserProfileRow = {
  id: string;
  full_name: string;
  email: string;
  monthly_income: number | string;
  monthly_fixed_costs: number | string;
  monthly_savings_target: number | string;
  preferred_currency: "BRL";
  updated_at: string;
};

type CapitalEntryRow = {
  id: string;
  user_id: string;
  type: "income" | "expense";
  title: string;
  category: string;
  amount: number | string;
  transaction_date: string;
  notes: string;
  recurring: boolean;
  created_at: string;
  updated_at: string;
};

type DebtRow = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  amount: number | string;
  debt_type: "fixed" | "installment";
  installments: number | null;
  paid_installments: number;
  due_date: string;
  description: string;
  created_at: string;
  updated_at: string;
};

type BudgetTargetRow = {
  user_id: string;
  category: string;
  monthly_limit: number | string;
};

const isNoRowsError = (error: { code?: string } | null | undefined) => error?.code === "PGRST116";

const toDisplayName = (email?: string | null) => {
  if (!email) {
    return "Usuario";
  }

  const [localPart] = email.split("@");

  if (!localPart) {
    return "Usuario";
  }

  return localPart
    .replace(/[._-]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((chunk) => `${chunk[0].toUpperCase()}${chunk.slice(1)}`)
    .join(" ");
};

const toErrorMessage = (error: unknown, fallbackMessage: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
};

const toNumber = (value: number | string | null | undefined) => Number(value ?? 0);

const mapUserRowToModel = (row: UserProfileRow): UserProfile => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  monthlyIncome: toNumber(row.monthly_income),
  monthlyFixedCosts: toNumber(row.monthly_fixed_costs),
  monthlySavingsTarget: toNumber(row.monthly_savings_target),
  preferredCurrency: row.preferred_currency,
  updatedAt: row.updated_at,
});

const mapUserModelToRow = (userId: string, user: UserProfile): UserProfileRow => ({
  id: userId,
  full_name: user.fullName,
  email: user.email,
  monthly_income: user.monthlyIncome,
  monthly_fixed_costs: user.monthlyFixedCosts,
  monthly_savings_target: user.monthlySavingsTarget,
  preferred_currency: "BRL",
  updated_at: user.updatedAt,
});

const mapEntryRowToModel = (row: CapitalEntryRow): CapitalEntry => ({
  id: row.id,
  type: row.type,
  title: row.title,
  category: row.category,
  amount: toNumber(row.amount),
  transactionDate: row.transaction_date,
  notes: row.notes,
  recurring: row.recurring,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapEntryModelToRow = (userId: string, entry: CapitalEntry): CapitalEntryRow => ({
  id: entry.id,
  user_id: userId,
  type: entry.type,
  title: entry.title,
  category: entry.category,
  amount: entry.amount,
  transaction_date: entry.transactionDate,
  notes: entry.notes,
  recurring: entry.recurring,
  created_at: entry.createdAt,
  updated_at: entry.updatedAt,
});

const mapDebtRowToModel = (row: DebtRow): Debt => ({
  id: row.id,
  title: row.title,
  category: row.category,
  amount: toNumber(row.amount),
  debtType: row.debt_type,
  installments: row.installments,
  paidInstallments: row.paid_installments,
  dueDate: row.due_date,
  description: row.description,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapDebtModelToRow = (userId: string, debt: Debt): DebtRow => ({
  id: debt.id,
  user_id: userId,
  title: debt.title,
  category: debt.category,
  amount: debt.amount,
  debt_type: debt.debtType,
  installments: debt.installments,
  paid_installments: debt.paidInstallments,
  due_date: debt.dueDate,
  description: debt.description,
  created_at: debt.createdAt,
  updated_at: debt.updatedAt,
});

const mapBudgetRowToModel = (row: BudgetTargetRow): BudgetCategoryTarget => ({
  category: row.category,
  monthlyLimit: toNumber(row.monthly_limit),
});

const mapBudgetModelToRow = (userId: string, target: BudgetCategoryTarget): BudgetTargetRow => ({
  user_id: userId,
  category: target.category,
  monthly_limit: target.monthlyLimit,
});

export const buildSeedSnapshotForUser = ({
  userId,
  userEmail,
  fullName,
}: AuthUserSeedInput): FinanceSnapshot => {
  const baseSeed = buildSeedData();

  const seededTimestamp = nowAsIso();

  const resolvedName = fullName?.trim() || toDisplayName(userEmail);

  return {
    user: {
      ...baseSeed.user,
      id: userId,
      fullName: resolvedName,
      email: userEmail ?? baseSeed.user.email,
      updatedAt: seededTimestamp,
    },
    entries: baseSeed.entries.map((entry) => ({
      ...entry,
      id: createId(),
      createdAt: seededTimestamp,
      updatedAt: seededTimestamp,
    })),
    debts: baseSeed.debts.map((debt) => ({
      ...debt,
      id: createId(),
      createdAt: seededTimestamp,
      updatedAt: seededTimestamp,
    })),
    budgetTargets: baseSeed.budgetTargets,
  };
};

const loadSnapshotFromDatabase = async (userId: string): Promise<FinanceSnapshot | null> => {
  const [
    userResult,
    entriesResult,
    debtsResult,
    budgetTargetsResult,
  ] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle<UserProfileRow>(),
    supabase
      .from("capital_entries")
      .select("*")
      .eq("user_id", userId)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("debts")
      .select("*")
      .eq("user_id", userId)
      .order("due_date", { ascending: true }),
    supabase
      .from("budget_targets")
      .select("*")
      .eq("user_id", userId)
      .order("category", { ascending: true }),
  ]);

  if (userResult.error && !isNoRowsError(userResult.error)) {
    throw new Error(`Erro ao carregar perfil: ${userResult.error.message}`);
  }

  if (entriesResult.error) {
    throw new Error(`Erro ao carregar transacoes: ${entriesResult.error.message}`);
  }

  if (debtsResult.error) {
    throw new Error(`Erro ao carregar dividas: ${debtsResult.error.message}`);
  }

  if (budgetTargetsResult.error) {
    throw new Error(`Erro ao carregar metas de orcamento: ${budgetTargetsResult.error.message}`);
  }

  if (!userResult.data) {
    return null;
  }

  return {
    user: mapUserRowToModel(userResult.data),
    entries: (entriesResult.data ?? []).map((row) => mapEntryRowToModel(row as CapitalEntryRow)),
    debts: (debtsResult.data ?? []).map((row) => mapDebtRowToModel(row as DebtRow)),
    budgetTargets: (budgetTargetsResult.data ?? []).map((row) =>
      mapBudgetRowToModel(row as BudgetTargetRow)
    ),
  };
};

export const replaceFinanceSnapshotInDatabase = async (
  userId: string,
  snapshot: FinanceSnapshot
) => {
  const userRow = mapUserModelToRow(userId, snapshot.user);

  const { error: upsertUserError } = await supabase
    .from("user_profiles")
    .upsert(userRow, { onConflict: "id" });

  if (upsertUserError) {
    throw new Error(`Erro ao salvar perfil: ${upsertUserError.message}`);
  }

  const { error: deleteEntriesError } = await supabase
    .from("capital_entries")
    .delete()
    .eq("user_id", userId);

  if (deleteEntriesError) {
    throw new Error(`Erro ao limpar transacoes: ${deleteEntriesError.message}`);
  }

  if (snapshot.entries.length > 0) {
    const { error: insertEntriesError } = await supabase
      .from("capital_entries")
      .insert(snapshot.entries.map((entry) => mapEntryModelToRow(userId, entry)));

    if (insertEntriesError) {
      throw new Error(`Erro ao inserir transacoes: ${insertEntriesError.message}`);
    }
  }

  const { error: deleteDebtsError } = await supabase
    .from("debts")
    .delete()
    .eq("user_id", userId);

  if (deleteDebtsError) {
    throw new Error(`Erro ao limpar dividas: ${deleteDebtsError.message}`);
  }

  if (snapshot.debts.length > 0) {
    const { error: insertDebtsError } = await supabase
      .from("debts")
      .insert(snapshot.debts.map((debt) => mapDebtModelToRow(userId, debt)));

    if (insertDebtsError) {
      throw new Error(`Erro ao inserir dividas: ${insertDebtsError.message}`);
    }
  }

  const { error: deleteBudgetTargetsError } = await supabase
    .from("budget_targets")
    .delete()
    .eq("user_id", userId);

  if (deleteBudgetTargetsError) {
    throw new Error(`Erro ao limpar metas de orcamento: ${deleteBudgetTargetsError.message}`);
  }

  if (snapshot.budgetTargets.length > 0) {
    const { error: insertBudgetTargetsError } = await supabase
      .from("budget_targets")
      .insert(snapshot.budgetTargets.map((target) => mapBudgetModelToRow(userId, target)));

    if (insertBudgetTargetsError) {
      throw new Error(`Erro ao inserir metas de orcamento: ${insertBudgetTargetsError.message}`);
    }
  }
};

const buildEmptySnapshotForUser = ({
  userId,
  userEmail,
  fullName,
}: AuthUserSeedInput): FinanceSnapshot => {
  const resolvedName = fullName?.trim() || toDisplayName(userEmail);

  return {
    user: {
      id: userId,
      fullName: resolvedName,
      email: userEmail ?? "",
      monthlyIncome: 0,
      monthlyFixedCosts: 0,
      monthlySavingsTarget: 0,
      preferredCurrency: "BRL",
      updatedAt: nowAsIso(),
    },
    entries: [],
    debts: [],
    budgetTargets: defaultBudgetTargets,
  };
};

export const fetchFinanceSnapshot = async (input: AuthUserSeedInput): Promise<FinanceSnapshot> => {
  const snapshot = await loadSnapshotFromDatabase(input.userId);

  if (snapshot) {
    return snapshot;
  }

  const emptySnapshot = buildEmptySnapshotForUser(input);

  await replaceFinanceSnapshotInDatabase(input.userId, emptySnapshot);

  return emptySnapshot;
};

export const upsertUserProfileInDatabase = async (
  userId: string,
  user: UserProfile
): Promise<UserProfile> => {
  const { data, error } = await supabase
    .from("user_profiles")
    .upsert(mapUserModelToRow(userId, user), { onConflict: "id" })
    .select("*")
    .single<UserProfileRow>();

  if (error) {
    throw new Error(`Erro ao salvar perfil: ${error.message}`);
  }

  return mapUserRowToModel(data);
};

export const upsertBudgetTargetInDatabase = async (
  userId: string,
  target: BudgetCategoryTarget,
  previousCategory?: string
): Promise<BudgetCategoryTarget> => {
  if (previousCategory && previousCategory !== target.category) {
    const { error: deleteError } = await supabase
      .from("budget_targets")
      .delete()
      .eq("user_id", userId)
      .eq("category", previousCategory);

    if (deleteError) {
      throw new Error(`Erro ao atualizar categoria de meta: ${deleteError.message}`);
    }
  }

  const { data, error } = await supabase
    .from("budget_targets")
    .upsert(mapBudgetModelToRow(userId, target), { onConflict: "user_id,category" })
    .select("*")
    .single<BudgetTargetRow>();

  if (error) {
    throw new Error(`Erro ao salvar meta de orcamento: ${error.message}`);
  }

  return mapBudgetRowToModel(data);
};

export const createEntryInDatabase = async (
  userId: string,
  entry: CapitalEntry
): Promise<CapitalEntry> => {
  const { data, error } = await supabase
    .from("capital_entries")
    .insert(mapEntryModelToRow(userId, entry))
    .select("*")
    .single<CapitalEntryRow>();

  if (error) {
    throw new Error(`Erro ao inserir transacao: ${error.message}`);
  }

  return mapEntryRowToModel(data);
};

const mapEntryUpdateToRow = (
  input: Partial<Omit<CapitalEntry, "id" | "createdAt" | "updatedAt">>
): Partial<CapitalEntryRow> => {
  const patch: Partial<CapitalEntryRow> = {};

  if (input.type !== undefined) {
    patch.type = input.type;
  }

  if (input.title !== undefined) {
    patch.title = input.title;
  }

  if (input.category !== undefined) {
    patch.category = input.category;
  }

  if (input.amount !== undefined) {
    patch.amount = input.amount;
  }

  if (input.transactionDate !== undefined) {
    patch.transaction_date = input.transactionDate;
  }

  if (input.notes !== undefined) {
    patch.notes = input.notes;
  }

  if (input.recurring !== undefined) {
    patch.recurring = input.recurring;
  }

  return patch;
};

export const updateEntryInDatabase = async (
  userId: string,
  entryId: string,
  input: Partial<Omit<CapitalEntry, "id" | "createdAt" | "updatedAt">>
): Promise<CapitalEntry> => {
  const patch = {
    ...mapEntryUpdateToRow(input),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("capital_entries")
    .update(patch)
    .eq("id", entryId)
    .eq("user_id", userId)
    .select("*")
    .single<CapitalEntryRow>();

  if (error) {
    throw new Error(`Erro ao atualizar transacao: ${error.message}`);
  }

  return mapEntryRowToModel(data);
};

export const deleteEntryInDatabase = async (userId: string, entryId: string) => {
  const { error } = await supabase
    .from("capital_entries")
    .delete()
    .eq("id", entryId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Erro ao excluir transacao: ${error.message}`);
  }
};

export const createDebtInDatabase = async (userId: string, debt: Debt): Promise<Debt> => {
  const { data, error } = await supabase
    .from("debts")
    .insert(mapDebtModelToRow(userId, debt))
    .select("*")
    .single<DebtRow>();

  if (error) {
    throw new Error(`Erro ao inserir divida: ${error.message}`);
  }

  return mapDebtRowToModel(data);
};

const mapDebtUpdateToRow = (
  input: Partial<Omit<Debt, "id" | "createdAt" | "updatedAt">>
): Partial<DebtRow> => {
  const patch: Partial<DebtRow> = {};

  if (input.title !== undefined) {
    patch.title = input.title;
  }

  if (input.category !== undefined) {
    patch.category = input.category;
  }

  if (input.amount !== undefined) {
    patch.amount = input.amount;
  }

  if (input.debtType !== undefined) {
    patch.debt_type = input.debtType;
  }

  if (input.installments !== undefined) {
    patch.installments = input.installments;
  }

  if (input.paidInstallments !== undefined) {
    patch.paid_installments = input.paidInstallments;
  }

  if (input.dueDate !== undefined) {
    patch.due_date = input.dueDate;
  }

  if (input.description !== undefined) {
    patch.description = input.description;
  }

  return patch;
};

export const updateDebtInDatabase = async (
  userId: string,
  debtId: string,
  input: Partial<Omit<Debt, "id" | "createdAt" | "updatedAt">>
): Promise<Debt> => {
  const patch = {
    ...mapDebtUpdateToRow(input),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("debts")
    .update(patch)
    .eq("id", debtId)
    .eq("user_id", userId)
    .select("*")
    .single<DebtRow>();

  if (error) {
    throw new Error(`Erro ao atualizar divida: ${error.message}`);
  }

  return mapDebtRowToModel(data);
};

export const deleteDebtInDatabase = async (userId: string, debtId: string) => {
  const { error } = await supabase
    .from("debts")
    .delete()
    .eq("id", debtId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Erro ao excluir divida: ${error.message}`);
  }
};

export const toSupabaseErrorMessage = (error: unknown, fallbackMessage: string) =>
  toErrorMessage(error, fallbackMessage);
