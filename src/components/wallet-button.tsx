"use client";

import { LogOut, Wallet } from "lucide-react";
import type { UseWalletReturn } from "@/hooks/useWallet";
import { Button } from "@/components/ui/button";
import { truncateAddress } from "@/lib/utils";

interface Props {
  wallet: UseWalletReturn;
}

export function WalletButton({ wallet }: Props) {
  const { status, session, connect, disconnect } = wallet;

  if (status === "connected" && session) {
    return (
      <div className="flex items-center gap-2">
        <span
          className="rounded-lg border border-border bg-elevated px-3 py-2 font-mono text-xs text-fg/90"
          title={session.address}
        >
          {truncateAddress(session.address, 6, 6)}
        </span>
        <Button variant="secondary" size="sm" onClick={disconnect} aria-label="Disconnect wallet">
          <LogOut className="h-4 w-4" aria-hidden />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={connect} disabled={status === "connecting"}>
      <Wallet className="h-4 w-4" aria-hidden />
      {status === "connecting" ? "Connecting…" : "Connect Freighter"}
    </Button>
  );
}
