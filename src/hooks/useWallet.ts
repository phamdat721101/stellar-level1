"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { freighterWallet, type WalletService, type WalletSession } from "@/lib/stellar/wallet";

export type WalletStatus = "idle" | "connecting" | "connected" | "error";

export interface UseWalletReturn {
  status: WalletStatus;
  session: WalletSession | null;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

/**
 * Wallet hook. Holds session state and reacts to Freighter account/network
 * changes. App-side disconnect clears local state — Freighter has no native
 * disconnect, so to fully revoke, the user removes the app from Freighter's
 * allow-list inside the extension.
 */
export function useWallet(wallet: WalletService = freighterWallet): UseWalletReturn {
  const [status, setStatus] = useState<WalletStatus>("idle");
  const [session, setSession] = useState<WalletSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unsubRef = useRef<(() => void) | null>(null);
  const disconnectedRef = useRef(false);

  const subscribe = useCallback(() => {
    unsubRef.current?.();
    unsubRef.current = wallet.watchChanges((change) => {
      if (disconnectedRef.current) return;
      setSession(change);
    });
  }, [wallet]);

  // Silent restore on mount: if user previously authorised, pick up session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await wallet.getCurrent();
      if (cancelled) return;
      if (res.ok && res.value) {
        setSession(res.value);
        setStatus("connected");
        subscribe();
      }
    })();
    return () => {
      cancelled = true;
      unsubRef.current?.();
    };
  }, [wallet, subscribe]);

  const connect = useCallback(async () => {
    setStatus("connecting");
    setError(null);
    disconnectedRef.current = false;
    const res = await wallet.connect();
    if (!res.ok) {
      setStatus("error");
      setError(res.error);
      return;
    }
    setSession(res.value);
    setStatus("connected");
    subscribe();
  }, [wallet, subscribe]);

  const disconnect = useCallback(() => {
    disconnectedRef.current = true;
    unsubRef.current?.();
    unsubRef.current = null;
    setSession(null);
    setStatus("idle");
    setError(null);
  }, []);

  return { status, session, error, connect, disconnect };
}
