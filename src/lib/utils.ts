import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { config } from "./constants";

/** Merge Tailwind classes, deduping conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** GABCD…WXYZ — abbreviated Stellar address for compact display. */
export function truncateAddress(address: string, head = 4, tail = 4): string {
  if (!address || address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

/**
 * Formats a Stellar amount string (up to 7 decimals) for display:
 * trims trailing zeros, leaves at least one decimal place, and adds thousands
 * separators on the integer part.
 */
export function formatXlm(amount: string | number): string {
  const n = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(n)) return "0";
  const fixed = n.toFixed(7);
  const trimmed = fixed.replace(/0+$/, "").replace(/\.$/, "");
  const [intPart, decPart] = trimmed.split(".");
  const safeInt = intPart ?? "0";
  const withSep = safeInt.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decPart ? `${withSep}.${decPart}` : withSep;
}

/** Build a Stellar Expert URL for a tx hash or account address. */
export function explorerUrl(target: string, kind: "tx" | "account"): string {
  const path = kind === "tx" ? "tx" : "account";
  return `${config.EXPLORER_BASE}/${path}/${target}`;
}
