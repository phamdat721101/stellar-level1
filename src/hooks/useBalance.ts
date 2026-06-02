"use client";

import { useCallback, useEffect, useState } from "react";
import { getXlmBalance } from "@/lib/stellar/horizon";

export interface UseBalanceReturn {
  balance: string;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useBalance(address: string | null | undefined): UseBalanceReturn {
  const [balance, setBalance] = useState<string>("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    const res = await getXlmBalance(address);
    if (res.ok) {
      setBalance(res.value);
    } else {
      setError(res.error);
      setBalance("0");
    }
    setLoading(false);
  }, [address]);

  useEffect(() => {
    if (!address) {
      setBalance("0");
      setError(null);
      return;
    }
    void refresh();
  }, [address, refresh]);

  return { balance, loading, error, refresh };
}
