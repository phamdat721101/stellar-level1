import { describe, expect, it } from "vitest";
import { normalizeStellarError } from "../errors";

describe("normalizeStellarError", () => {
  it("maps op_underfunded to a friendly message", () => {
    const err = {
      response: {
        status: 400,
        data: {
          extras: { result_codes: { transaction: "tx_failed", operations: ["op_underfunded"] } },
        },
      },
    };
    expect(normalizeStellarError(err)).toMatch(/not have enough/i);
  });

  it("maps op_no_destination to fund-via-Friendbot hint", () => {
    const err = {
      response: {
        data: {
          extras: { result_codes: { transaction: "tx_failed", operations: ["op_no_destination"] } },
        },
      },
    };
    expect(normalizeStellarError(err)).toMatch(/destination account/i);
  });

  it("maps tx_bad_seq to refresh-and-retry hint", () => {
    const err = {
      response: {
        data: { extras: { result_codes: { transaction: "tx_bad_seq" } } },
      },
    };
    expect(normalizeStellarError(err)).toMatch(/sequence/i);
  });

  it("falls back to Horizon title when no result codes are present", () => {
    expect(
      normalizeStellarError({ response: { data: { title: "Resource Missing" } } }),
    ).toBe("Resource Missing");
  });

  it("treats 404 as account-not-found", () => {
    expect(normalizeStellarError({ response: { status: 404 } })).toMatch(/not found/i);
  });

  it("falls back to message field", () => {
    expect(normalizeStellarError({ message: "boom" })).toBe("boom");
  });

  it("falls back to plain string errors", () => {
    expect(normalizeStellarError("network down")).toBe("network down");
  });

  it("returns a generic message for unknown shapes", () => {
    expect(normalizeStellarError({})).toMatch(/something went wrong/i);
  });
});
