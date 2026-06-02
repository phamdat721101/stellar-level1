"use client";

import { Github, Wallet } from "lucide-react";
import { useBalance } from "@/hooks/useBalance";
import { usePaymentHistory } from "@/hooks/usePaymentHistory";
import { useSendPayment } from "@/hooks/useSendPayment";
import { useWallet } from "@/hooks/useWallet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BalanceCard } from "@/components/balance-card";
import { HistoryList } from "@/components/history-list";
import { NetworkBanner } from "@/components/network-banner";
import { SendForm } from "@/components/send-form";
import { TxResult } from "@/components/tx-result";
import { WalletButton } from "@/components/wallet-button";

export default function Page() {
  const wallet = useWallet();
  const address = wallet.session?.address ?? null;

  const balance = useBalance(address);
  const history = usePaymentHistory(address);

  const send = useSendPayment({
    onSuccess: () => {
      void balance.refresh();
      void history.refresh();
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary">
            <Wallet className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">StellarPay Lite</h1>
            <p className="text-xs text-muted">Send XLM on Stellar Testnet</p>
          </div>
        </div>
        <WalletButton wallet={wallet} />
      </header>

      <div className="space-y-4">
        <NetworkBanner network={wallet.session?.network ?? null} />

        {wallet.status === "error" && wallet.error ? (
          <Alert tone="danger">
            <AlertTitle>Could not connect wallet</AlertTitle>
            <AlertDescription>{wallet.error}</AlertDescription>
          </Alert>
        ) : null}

        {!address ? (
          <Alert tone="info" className="text-center">
            <AlertTitle>Connect your Freighter wallet to begin</AlertTitle>
            <AlertDescription>
              Install Freighter from{" "}
              <a
                href="https://freighter.app"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                freighter.app
              </a>
              , set it to <span className="font-mono">TESTNET</span>, and click{" "}
              <span className="font-mono">Connect Freighter</span> above.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <BalanceCard address={address} balance={balance} />
              <SendForm
                sourceAddress={address}
                status={send.status}
                onSubmit={(values) => void send.send(address, values)}
              />
            </div>

            <TxResult hash={send.hash} error={send.error} onReset={send.reset} />

            <HistoryList ownAddress={address} history={history} />
          </>
        )}
      </div>

      <footer className="mt-12 flex items-center justify-between border-t border-border pt-6 text-xs text-muted">
        <span>Stellar Journey to Mastery — Level 1 (White Belt)</span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 hover:text-fg"
        >
          <Github className="h-3.5 w-3.5" aria-hidden /> Source
        </a>
      </footer>
    </div>
  );
}
