"use client";

import { CheckCircle2, Copy, ExternalLink, XCircle } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { explorerUrl, truncateAddress } from "@/lib/utils";

interface Props {
  hash: string | null;
  error: string | null;
  onReset: () => void;
}

export function TxResult({ hash, error, onReset }: Props) {
  const [copied, setCopied] = useState(false);

  if (hash) {
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(hash);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {
        /* clipboard unavailable */
      }
    };

    return (
      <Alert tone="success" className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="flex-1">
          <AlertTitle>Payment sent</AlertTitle>
          <AlertDescription>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs" title={hash}>
                {truncateAddress(hash, 8, 8)}
              </span>
              <Button size="sm" variant="ghost" onClick={handleCopy} aria-label="Copy hash">
                <Copy className="h-3.5 w-3.5" aria-hidden />
                {copied ? "Copied" : "Copy"}
              </Button>
              <a
                href={explorerUrl(hash, "tx")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                View on Stellar Expert
                <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
              <Button size="sm" variant="ghost" onClick={onReset} className="ml-auto">
                Send another
              </Button>
            </div>
          </AlertDescription>
        </div>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert tone="danger" className="flex items-start gap-3">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="flex-1">
          <AlertTitle>Transaction failed</AlertTitle>
          <AlertDescription>
            <span>{error}</span>
            <Button size="sm" variant="ghost" onClick={onReset} className="ml-2">
              Dismiss
            </Button>
          </AlertDescription>
        </div>
      </Alert>
    );
  }

  return null;
}
