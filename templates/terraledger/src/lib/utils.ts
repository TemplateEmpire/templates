import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Format a number as tCO2e with thousands separator */
export function formatCO2(value: number, decimals = 1): string {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: decimals })} tCO\u2082e`;
}

/** Format a percentage change with sign */
export function formatChange(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}