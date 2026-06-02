import { Horizon, TransactionBuilder } from "@stellar/stellar-sdk";
import { config } from "@/lib/constants";
import { err, ok, type Result } from "@/lib/result";
import { normalizeStellarError } from "./errors";

/**
 * One Horizon server per process. Lazily initialised so unit tests can run
 * without instantiating it. Exported via `getServer()`, never mutated.
 */
let serverInstance: Horizon.Server | null = null;
function getServer(): Horizon.Server {
  if (!serverInstance) {
    serverInstance = new Horizon.Server(config.HORIZON_URL);
  }
  return serverInstance;
}

/** Slim payment record for the UI — we don't leak Horizon types upstream. */
export type PaymentRecord = {
  id: string;
  hash: string;
  type: "payment" | "create_account";
  from: string;
  to: string;
  amount: string;
  createdAt: string;
  successful: boolean;
};

/** Loads the native (XLM) balance. Returns "0" if account is not yet funded. */
export async function getXlmBalance(address: string): Promise<Result<string>> {
  try {
    const account = await getServer().loadAccount(address);
    const native = account.balances.find((b) => b.asset_type === "native");
    return ok(native?.balance ?? "0");
  } catch (e) {
    const status = (e as { response?: { status?: number } }).response?.status;
    if (status === 404) return ok("0"); // unfunded — render friendly empty state
    return err(normalizeStellarError(e));
  }
}

/** Loads the source Account object — used by the transaction builder. */
export async function loadSourceAccount(
  address: string,
): Promise<Result<Awaited<ReturnType<Horizon.Server["loadAccount"]>>>> {
  try {
    const account = await getServer().loadAccount(address);
    return ok(account);
  } catch (e) {
    const status = (e as { response?: { status?: number } }).response?.status;
    if (status === 404) return err("Source account is not funded yet. Fund it via Friendbot.");
    return err(normalizeStellarError(e));
  }
}

/** Recent payment-style operations (payment + create_account) on an account. */
export async function listPayments(
  address: string,
  limit: number = config.HISTORY_LIMIT,
): Promise<Result<PaymentRecord[]>> {
  try {
    const page = await getServer()
      .payments()
      .forAccount(address)
      .order("desc")
      .limit(limit)
      .includeFailed(false)
      .call();

    const records: PaymentRecord[] = page.records
      .filter((r) => r.type === "payment" || r.type === "create_account")
      .map((r) => {
        if (r.type === "create_account") {
          return {
            id: r.id,
            hash: r.transaction_hash,
            type: "create_account" as const,
            from: r.funder,
            to: r.account,
            amount: r.starting_balance,
            createdAt: r.created_at,
            successful: r.transaction_successful,
          };
        }
        // r.type === "payment"
        const p = r as Extract<typeof r, { type: "payment" }>;
        return {
          id: p.id,
          hash: p.transaction_hash,
          type: "payment" as const,
          from: p.from,
          to: p.to,
          amount: p.amount,
          createdAt: p.created_at,
          successful: p.transaction_successful,
        };
      });

    return ok(records);
  } catch (e) {
    return err(normalizeStellarError(e));
  }
}

/** Submits a signed transaction XDR and returns the resulting hash. */
export async function submitSignedXdr(
  signedXdr: string,
  networkPassphrase: string,
): Promise<Result<{ hash: string }>> {
  try {
    const tx = TransactionBuilder.fromXDR(signedXdr, networkPassphrase);
    const result = (await getServer().submitTransaction(tx)) as { hash: string };
    return ok({ hash: result.hash });
  } catch (e) {
    return err(normalizeStellarError(e));
  }
}

/** Exposed for tests/transaction builder so they share the same server config. */
export const horizonInternal = { getServer };
