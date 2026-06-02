import { Account, Networks, TransactionBuilder } from "@stellar/stellar-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ok } from "@/lib/result";

const SOURCE = "GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJVSGZ";
const DEST = "GBZXN7PIRZGNMHGA7MUUUF4GWPY5AYPV6LY4UV2GL6VJGIQRXFDNMADI";

vi.mock("../horizon", () => ({
  loadSourceAccount: vi.fn(async (address: string) =>
    ok(new Account(address, "100")), // sequence will be incremented to 101 by builder
  ),
}));

describe("buildPaymentTransaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("builds a single XLM payment op with the right amount and destination", async () => {
    const { buildPaymentTransaction } = await import("../transactions");

    const res = await buildPaymentTransaction({
      sourceAddress: SOURCE,
      destination: DEST,
      amount: "1.2345",
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.networkPassphrase).toBe(Networks.TESTNET);

    const tx = TransactionBuilder.fromXDR(res.value.xdr, Networks.TESTNET);
    expect("operations" in tx ? tx.operations.length : 0).toBe(1);
    if (!("operations" in tx)) throw new Error("Expected classic Transaction");
    const op = tx.operations[0];
    expect(op?.type).toBe("payment");
    if (op?.type !== "payment") return;
    expect(op.destination).toBe(DEST);
    expect(Number(op.amount)).toBe(1.2345);
    expect(op.asset.isNative()).toBe(true);
  });

  it("attaches a text memo when supplied", async () => {
    const { buildPaymentTransaction } = await import("../transactions");

    const res = await buildPaymentTransaction({
      sourceAddress: SOURCE,
      destination: DEST,
      amount: "1",
      memo: "thanks!",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const tx = TransactionBuilder.fromXDR(res.value.xdr, Networks.TESTNET);
    if (!("memo" in tx)) throw new Error("Expected classic Transaction");
    expect(tx.memo.type).toBe("text");
    expect(tx.memo.value?.toString()).toBe("thanks!");
  });

  it("omits memo when not supplied", async () => {
    const { buildPaymentTransaction } = await import("../transactions");

    const res = await buildPaymentTransaction({
      sourceAddress: SOURCE,
      destination: DEST,
      amount: "1",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const tx = TransactionBuilder.fromXDR(res.value.xdr, Networks.TESTNET);
    if (!("memo" in tx)) throw new Error("Expected classic Transaction");
    expect(tx.memo.type).toBe("none");
  });

  it("uses BASE_FEE per operation", async () => {
    const { buildPaymentTransaction } = await import("../transactions");
    const { config } = await import("@/lib/constants");

    const res = await buildPaymentTransaction({
      sourceAddress: SOURCE,
      destination: DEST,
      amount: "1",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const tx = TransactionBuilder.fromXDR(res.value.xdr, Networks.TESTNET);
    // fee is per-op total in stroops
    expect(tx.fee).toBe(config.BASE_FEE);
  });

  it("returns an err Result when destination is malformed", async () => {
    const { buildPaymentTransaction } = await import("../transactions");

    const res = await buildPaymentTransaction({
      sourceAddress: SOURCE,
      destination: "not-an-address",
      amount: "1",
    });
    expect(res.ok).toBe(false);
  });
});
