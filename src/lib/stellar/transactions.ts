import { Asset, Memo, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import { config } from "@/lib/constants";
import { err, ok, type Result } from "@/lib/result";
import { loadSourceAccount } from "./horizon";

export interface BuildPaymentArgs {
  sourceAddress: string;
  destination: string;
  amount: string;
  memo?: string;
}

export interface BuiltPayment {
  xdr: string;
  networkPassphrase: string;
}

/**
 * Builds an XLM payment transaction ready for the wallet to sign.
 *
 * - Loads source account sequence from Horizon
 * - Asset is XLM (native)
 * - Optional text memo (≤ 28 bytes — already validated upstream)
 * - Fee = config.BASE_FEE per op, timebounds = config.TX_TIMEOUT_SECONDS
 *
 * Note: the SDK validates StrKeys when adding operations, so a malformed
 * destination here surfaces as a thrown error which we normalise to a Result.
 */
export async function buildPaymentTransaction(
  args: BuildPaymentArgs,
): Promise<Result<BuiltPayment>> {
  const sourceRes = await loadSourceAccount(args.sourceAddress);
  if (!sourceRes.ok) return err(sourceRes.error);

  try {
    const builder = new TransactionBuilder(sourceRes.value, {
      fee: config.BASE_FEE,
      networkPassphrase: Networks.TESTNET,
    });

    if (args.memo && args.memo.length > 0) {
      builder.addMemo(Memo.text(args.memo));
    }

    builder.addOperation(
      Operation.payment({
        destination: args.destination,
        amount: args.amount,
        asset: Asset.native(),
      }),
    );

    const tx = builder.setTimeout(config.TX_TIMEOUT_SECONDS).build();

    return ok({
      xdr: tx.toXDR(),
      networkPassphrase: Networks.TESTNET,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to build transaction.";
    return err(message);
  }
}
