"use client";

import { ArrowDownLeft, ArrowUpRight, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { UsePaymentHistoryReturn } from "@/hooks/usePaymentHistory";
import { explorerUrl, formatXlm, truncateAddress } from "@/lib/utils";

interface Props {
  ownAddress: string;
  history: UsePaymentHistoryReturn;
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const seconds = Math.floor((Date.now() - then) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function HistoryList({ ownAddress, history }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest payments touching this account.</CardDescription>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void history.refresh()}
            disabled={history.loading}
            aria-label="Refresh history"
          >
            <RefreshCw
              className={`h-4 w-4 ${history.loading ? "animate-spin" : ""}`}
              aria-hidden
            />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {history.error ? (
          <p className="py-4 text-sm text-danger">{history.error}</p>
        ) : history.loading && history.payments.length === 0 ? (
          <div className="space-y-2 py-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-md bg-elevated/60" />
            ))}
          </div>
        ) : history.payments.length === 0 ? (
          <p className="py-4 text-sm text-muted">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {history.payments.map((p) => {
              const incoming = p.to === ownAddress;
              const counterparty = incoming ? p.from : p.to;
              const sign = incoming ? "+" : "−";
              return (
                <li key={p.id} className="flex items-center gap-3 py-3 text-sm">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      incoming ? "bg-success/15 text-success" : "bg-primary/15 text-primary"
                    }`}
                    aria-hidden
                  >
                    {incoming ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">
                        {incoming ? "Received" : "Sent"}
                        {p.type === "create_account" ? " (new account)" : null}
                      </span>
                      <span
                        className={`font-mono text-sm tabular-nums ${
                          incoming ? "text-success" : "text-fg"
                        }`}
                      >
                        {sign}
                        {formatXlm(p.amount)} XLM
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <a
                        href={explorerUrl(counterparty, "account")}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono hover:text-primary"
                        title={counterparty}
                      >
                        {truncateAddress(counterparty)}
                      </a>
                      <div className="flex items-center gap-2">
                        <span>{formatRelative(p.createdAt)}</span>
                        <a
                          href={explorerUrl(p.hash, "tx")}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 hover:text-primary"
                          aria-label="View transaction"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
