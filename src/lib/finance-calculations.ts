import {
  addMonths,
  differenceInCalendarMonths,
  format,
  isAfter,
  isBefore,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  subDays,
} from "date-fns";

import {
  BudgetCategoryTarget,
  CapitalEntry,
  Debt,
  ForecastPoint,
  UpcomingEvent,
  UserProfile,
} from "@/types/finance";

const toDate = (value: string) => {
  if (value.includes("T")) {
    return parseISO(value);
  }

  return parseISO(`${value}T00:00:00`);
};

export const getEntrySignedValue = (entry: CapitalEntry) =>
  entry.type === "income" ? entry.amount : -entry.amount;

export const getCurrentBalance = (entries: CapitalEntry[]) =>
  entries.reduce((total, entry) => total + getEntrySignedValue(entry), 0);

export const getMonthlySummary = (entries: CapitalEntry[], referenceDate = new Date()) => {
  const monthEntries = entries.filter((entry) =>
    isSameMonth(toDate(entry.transactionDate), referenceDate)
  );

  const income = monthEntries
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0);

  const expenses = monthEntries
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0);

  return {
    income,
    expenses,
    net: income - expenses,
  };
};

export const getWeeklySpendingSeries = (entries: CapitalEntry[], referenceDate = new Date()) => {
  const periodStart = subDays(startOfDay(referenceDate), 6);

  return Array.from({ length: 7 }).map((_, index) => {
    const day = subDays(startOfDay(referenceDate), 6 - index);

    const daySpend = entries
      .filter((entry) => {
        const transactionDate = startOfDay(toDate(entry.transactionDate));
        return (
          entry.type === "expense" &&
          !isBefore(transactionDate, periodStart) &&
          !isAfter(transactionDate, startOfDay(referenceDate)) &&
          format(transactionDate, "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
        );
      })
      .reduce((total, entry) => total + entry.amount, 0);

    return {
      dayLabel: format(day, "EEE").toUpperCase(),
      value: Number(daySpend.toFixed(2)),
    };
  });
};

export const getInstallmentAmount = (debt: Debt) => {
  if (debt.debtType === "fixed") {
    return debt.amount;
  }

  if (!debt.installments || debt.installments <= 0) {
    return debt.amount;
  }

  return debt.amount / debt.installments;
};

export const getOutstandingDebtTotal = (debts: Debt[]) =>
  debts.reduce((total, debt) => {
    if (debt.debtType === "fixed") {
      return total + debt.amount;
    }

    const remainingInstallments = Math.max(
      (debt.installments ?? 0) - debt.paidInstallments,
      0
    );

    return total + getInstallmentAmount(debt) * remainingInstallments;
  }, 0);

export const getDebtObligationForMonth = (debts: Debt[], monthDate: Date) => {
  const monthStart = startOfMonth(monthDate);

  return debts.reduce((total, debt) => {
    const debtStartMonth = startOfMonth(toDate(debt.dueDate));

    if (debt.debtType === "fixed") {
      return total + debt.amount;
    }

    const monthOffset = differenceInCalendarMonths(monthStart, debtStartMonth);
    const remainingInstallments = Math.max((debt.installments ?? 0) - debt.paidInstallments, 0);

    if (monthOffset < 0 || monthOffset >= remainingInstallments) {
      return total;
    }

    return total + getInstallmentAmount(debt);
  }, 0);
};

export const buildBudgetHealth = (
  entries: CapitalEntry[],
  targets: BudgetCategoryTarget[],
  referenceDate = new Date()
) =>
  targets.map((target) => {
    const spent = entries
      .filter((entry) => {
        const isCurrentMonth = isSameMonth(toDate(entry.transactionDate), referenceDate);
        return (
          entry.type === "expense" &&
          isCurrentMonth &&
          entry.category.toLowerCase() === target.category.toLowerCase()
        );
      })
      .reduce((total, entry) => total + entry.amount, 0);

    const usagePercent = target.monthlyLimit === 0 ? 0 : (spent / target.monthlyLimit) * 100;

    return {
      category: target.category,
      spent,
      limit: target.monthlyLimit,
      usagePercent: Number(Math.min(usagePercent, 100).toFixed(1)),
      remaining: Number(Math.max(target.monthlyLimit - spent, 0).toFixed(2)),
    };
  });

export const buildForecast = (
  user: UserProfile,
  entries: CapitalEntry[],
  debts: Debt[],
  months = 6
): ForecastPoint[] => {
  const recurringIncome = entries
    .filter((entry) => entry.recurring && entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0);

  const recurringExpenses = entries
    .filter((entry) => entry.recurring && entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0);

  let rollingBalance = getCurrentBalance(entries);

  return Array.from({ length: months }).map((_, index) => {
    const monthDate = addMonths(startOfMonth(new Date()), index);
    const debtObligations = getDebtObligationForMonth(debts, monthDate);

    const monthIncome = user.monthlyIncome + recurringIncome;
    const monthExpenses = user.monthlyFixedCosts + recurringExpenses + debtObligations;

    rollingBalance += monthIncome - monthExpenses;

    return {
      monthLabel: format(monthDate, "MMM yy").toUpperCase(),
      income: Number(monthIncome.toFixed(2)),
      expenses: Number(monthExpenses.toFixed(2)),
      projectedBalance: Number(rollingBalance.toFixed(2)),
    };
  });
};

const buildInstallmentEvents = (debt: Debt): UpcomingEvent[] => {
  const remainingInstallments = Math.max((debt.installments ?? 0) - debt.paidInstallments, 0);

  return Array.from({ length: remainingInstallments }).map((_, index) => {
    const eventDate = addMonths(toDate(debt.dueDate), index);

    return {
      id: `${debt.id}-${index}`,
      title: debt.title,
      date: eventDate.toISOString(),
      amount: getInstallmentAmount(debt),
      type: "expense",
      description: `${debt.category} - parcela ${debt.paidInstallments + index + 1}`,
    };
  });
};

const buildFixedEvents = (debt: Debt, monthsAhead = 6): UpcomingEvent[] => {
  return Array.from({ length: monthsAhead }).map((_, index) => {
    const eventDate = addMonths(toDate(debt.dueDate), index);

    return {
      id: `${debt.id}-fixed-${index}`,
      title: debt.title,
      date: eventDate.toISOString(),
      amount: debt.amount,
      type: "expense",
      description: `${debt.category} - vencimento recorrente`,
    };
  });
};

export const buildUpcomingEvents = (debts: Debt[], limit = 6): UpcomingEvent[] => {
  const now = new Date();

  const events = debts.flatMap((debt) =>
    debt.debtType === "fixed" ? buildFixedEvents(debt) : buildInstallmentEvents(debt)
  );

  return events
    .filter((event) => !isBefore(toDate(event.date), now))
    .sort((a, b) => toDate(a.date).getTime() - toDate(b.date).getTime())
    .slice(0, limit);
};
