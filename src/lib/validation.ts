import { z } from "zod";

/**
 * Stellar G-account: 1 + 55 chars, base32 alphabet (RFC 4648, no padding).
 * Full StrKey checksum validation is performed by the SDK at build/sign time;
 * this regex catches typos cheaply at the form layer.
 */
export const stellarAddressSchema = z
  .string()
  .trim()
  .regex(/^G[A-Z2-7]{55}$/, "Must be a 56-character Stellar account starting with G");

/**
 * XLM amount: positive, ≤ 7 decimal places (stroop precision), under the
 * lumens supply ceiling. We keep it as a string to preserve precision.
 */
export const amountSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,7})?$/, "Use up to 7 decimals (e.g. 1.2345)")
  .refine((s) => Number(s) > 0, "Amount must be greater than 0")
  .refine((s) => Number(s) <= 922_337_203_685, "Amount exceeds Stellar limits");

/** Optional text memo, ≤ 28 bytes UTF-8 (Stellar protocol limit). */
export const memoSchema = z
  .string()
  .trim()
  .max(28, "Memo must be ≤ 28 bytes")
  .refine((s) => new TextEncoder().encode(s).length <= 28, "Memo bytes exceed 28")
  .optional()
  .or(z.literal(""));

export const sendPaymentInputSchema = z.object({
  destination: stellarAddressSchema,
  amount: amountSchema,
  memo: memoSchema,
});

export type SendPaymentInput = z.infer<typeof sendPaymentInputSchema>;
