import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatINR } from "./currency";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return formatINR(amount);
}

export function formatDate(dateString?: string): string {
  if (!dateString) return 'Pending';
  return new Date(dateString).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
