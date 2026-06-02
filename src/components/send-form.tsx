"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SendStatus } from "@/hooks/useSendPayment";

interface Props {
  sourceAddress: string;
  status: SendStatus;
  onSubmit: (values: { destination: string; amount: string; memo?: string }) => void;
}

const STATUS_LABEL: Record<SendStatus, string> = {
  idle: "Send",
  validating: "Validating…",
  building: "Building transaction…",
  signing: "Awaiting signature…",
  submitting: "Submitting…",
  success: "Sent",
  error: "Send",
};

export function SendForm({ status, onSubmit }: Props) {
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");

  const isBusy =
    status === "validating" ||
    status === "building" ||
    status === "signing" ||
    status === "submitting";

  const canSubmit = destination.trim().length > 0 && amount.trim().length > 0 && !isBusy;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit({
      destination: destination.trim(),
      amount: amount.trim(),
      memo: memo.trim() || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send XLM</CardTitle>
        <CardDescription>Send a payment to any account on the Stellar testnet.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="destination">Destination address</Label>
            <Input
              id="destination"
              placeholder="GABCD…"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="amount">Amount (XLM)</Label>
            <Input
              id="amount"
              inputMode="decimal"
              placeholder="1.0000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="memo">Memo (optional, ≤ 28 bytes)</Label>
            <Input
              id="memo"
              placeholder="invoice #1234"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={28}
              className="font-sans"
            />
          </div>

          <Button type="submit" disabled={!canSubmit} className="mt-1">
            <Send className="h-4 w-4" aria-hidden />
            {STATUS_LABEL[status]}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
