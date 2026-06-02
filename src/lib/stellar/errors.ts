/**
 * Translates Stellar SDK / Horizon errors into user-friendly strings.
 * Centralised so every service in the app produces consistent messages.
 *
 * Horizon submit errors carry `response.data.extras.result_codes` with
 * shape `{ transaction: string, operations?: string[] }`.
 */

type HorizonErrorShape = {
  response?: {
    status?: number;
    data?: {
      title?: string;
      extras?: {
        result_codes?: { transaction?: string; operations?: string[] };
      };
    };
  };
  message?: string;
};

const TRANSACTION_CODES: Record<string, string> = {
  tx_failed: "Transaction failed — see operation result.",
  tx_bad_seq: "Transaction sequence number is out of date — refresh and retry.",
  tx_bad_auth: "Transaction signature is invalid.",
  tx_insufficient_balance: "Source account has insufficient balance.",
  tx_no_source_account: "Source account does not exist on the network.",
  tx_insufficient_fee: "Fee is below the network minimum.",
  tx_too_late: "Transaction expired before submission.",
  tx_too_early: "Transaction not yet valid (timebounds).",
};

const OPERATION_CODES: Record<string, string> = {
  op_underfunded: "Source account does not have enough XLM.",
  op_no_destination: "Destination account does not exist — fund it first via Friendbot.",
  op_no_trust: "Destination has no trustline for this asset.",
  op_line_full: "Destination cannot receive more of this asset.",
  op_malformed: "Payment input is malformed.",
  op_src_no_trust: "Source has no trustline for this asset.",
  op_no_issuer: "Asset issuer does not exist.",
};

export function normalizeStellarError(error: unknown): string {
  if (!error) return "Unknown error.";

  const e = error as HorizonErrorShape;

  // Horizon submit error path
  const codes = e.response?.data?.extras?.result_codes;
  if (codes) {
    const opCode = codes.operations?.find((c) => c && c !== "op_success");
    if (opCode) {
      const friendlyOp = OPERATION_CODES[opCode];
      if (friendlyOp) return friendlyOp;
      return `Operation failed: ${opCode}`;
    }
    if (codes.transaction) {
      const friendlyTx = TRANSACTION_CODES[codes.transaction];
      if (friendlyTx) return friendlyTx;
      return `Transaction failed: ${codes.transaction}`;
    }
  }

  if (e.response?.status === 404) return "Account not found on the network.";
  if (e.response?.data?.title) return e.response.data.title;
  if (e.message) return e.message;
  if (typeof error === "string") return error;
  return "Something went wrong. Please try again.";
}
