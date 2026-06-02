"use client";

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { config } from "@/lib/constants";

interface Props {
  network: string | null;
}

export function NetworkBanner({ network }: Props) {
  if (!network || network === config.NETWORK) return null;

  return (
    <Alert tone="warning" className="flex items-start gap-3">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>
        <AlertTitle>Wrong network</AlertTitle>
        <AlertDescription>
          Freighter is on <span className="font-mono">{network}</span>. This dApp uses{" "}
          <span className="font-mono">{config.NETWORK}</span> — switch in Freighter to send
          transactions on the right network.
        </AlertDescription>
      </div>
    </Alert>
  );
}
