"use client";

import { useCallback, useState } from "react";
import { submitSignedXdr } from "@/lib/stellar/horizon";
import { buildPaymentTransaction } from "@/lib/stellar/transactions";
import { freighterWallet, type WalletService } from "@/lib/stellar/wallet";
import { sendPaymentInputSchema, type SendPaymentInput } from "@/lib/validation";

export type SendStatus =
  | "idle"
  | "validating"
  | "building"
  | "signing"
  | "submitting"
  | "success"
  | "error";

export interface UseSendPaymentReturn {
  status: SendStatus;
  hash: string | null;
  error: string | null;
  send: (sourceAddress: string, input: SendPaymentInput) => Promise<void>;
  reset: () => void;
}

interface Options {
  /** Called once after successful submission so callers can refresh balance/history. */
  onSuccess?: (hash: string) => void;
  /** Inject a different wallet for testing or future multi-wallet support. */
  wallet?: WalletService;
}

export function useSendPayment(options: Options = {}): UseSendPaymentReturn {
  const wallet = options.wallet ?? freighterWallet;
  const [status, setStatus] = useState<SendStatus>("idle");
  const [hash, setHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (sourceAddress: string, input: SendPaymentInput) => {
      setError(null);
      setHash(null);

      setStatus("validating");
      const parsed = sendPaymentInputSchema.safeParse(input);
      if (!parsed.success) {
        setStatus("error");
        setError(parsed.error.issues[0]?.message ?? "Invalid input.");
        return;
      }
      const data = parsed.data;
      if (data.destination === sourceAddress) {
        setStatus("error");
        setError("Destination must be different from your own address.");
        return;
      }

      setStatus("building");
      const built = await buildPaymentTransaction({
        sourceAddress,
        destination: data.destination,
        amount: data.amount,
        memo: data.memo,
      });
      if (!built.ok) {
        setStatus("error");
        setError(built.error);
        return;
      }

      setStatus("signing");
      const signed = await wallet.signXdr(built.value.xdr, sourceAddress);
      if (!signed.ok) {
        setStatus("error");
        setError(signed.error);
        return;
      }

      setStatus("submitting");
      const submitted = await submitSignedXdr(signed.value, built.value.networkPassphrase);
      if (!submitted.ok) {
        setStatus("error");
        setError(submitted.error);
        return;
      }

      setHash(submitted.value.hash);
      setStatus("success");
      options.onSuccess?.(submitted.value.hash);
    },
    [wallet, options],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setHash(null);
    setError(null);
  }, []);

  return { status, hash, error, send, reset };
}
