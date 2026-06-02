"use client";

import { ExternalLink, RefreshCw } from "lucide-react";
import type { UseBalanceReturn } from "@/hooks/useBalance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { explorerUrl, formatXlm, truncateAddress } from "@/lib/utils";

interface Props {
  address: string;
  balance: UseBalanceReturn;
}

export function BalanceCard({ address, balance }: Props) {
  const isUnfunded = !balance.loading && !balance.error && balance.balance === "0";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>XLM Balance</CardTitle>
            <CardDescription>
              <a
                href={explorerUrl(address, "account")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono hover:text-primary"
                title={address}
              >
                {truncateAddress(address, 6, 6)}
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void balance.refresh()}
            disabled={balance.loading}
            aria-label="Refresh balance"
          >
            <RefreshCw className={`h-4 w-4 ${balance.loading ? "animate-spin" : ""}`} aria-hidden />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {balance.loading ? (
          <div className="h-10 w-40 animate-pulse rounded-md bg-elevated/60" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold tabular-nums">
              {formatXlm(balance.balance)}
            </span>
            <span className="text-sm text-muted">XLM</span>
          </div>
        )}
        {balance.error ? (
          <p className="mt-3 text-sm text-danger">{balance.error}</p>
        ) : isUnfunded ? (
          <p className="mt-3 text-sm text-muted">
            This account isn&apos;t funded yet. Fund it from the{" "}
            <a
              href={`https://lab.stellar.org/account/fund?address=${address}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              Stellar Lab Friendbot
            </a>
            .
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
