"use client";

import { useCallback, useEffect, useState } from "react";
import { listPayments, type PaymentRecord } from "@/lib/stellar/horizon";

export interface UsePaymentHistoryReturn {
  payments: PaymentRecord[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePaymentHistory(address: string | null | undefined): UsePaymentHistoryReturn {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    const res = await listPayments(address);
    if (res.ok) {
      setPayments(res.value);
    } else {
      setError(res.error);
      setPayments([]);
    }
    setLoading(false);
  }, [address]);

  useEffect(() => {
    if (!address) {
      setPayments([]);
      return;
    }
    void refresh();
  }, [address, refresh]);

  return { payments, loading, error, refresh };
}
