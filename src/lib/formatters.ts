import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { currencyFormatter } from "@/lib/constants";

export const formatCurrency = (value: number) => currencyFormatter.format(value);

export const formatDate = (value: string) => {
  const input = value.includes("T") ? value : `${value}T00:00:00`;
  return format(parseISO(input), "dd MMM yyyy", { locale: ptBR });
};

/** Returns the date portion (yyyy-MM-dd) of an ISO string, or today if empty. */
export const dateForInput = (value: string) => {
  if (!value) {
    return format(new Date(), "yyyy-MM-dd");
  }

  return value.includes("T") ? value.slice(0, 10) : value;
};

export const nowAsIso = () => new Date().toISOString();

export const createId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
};
