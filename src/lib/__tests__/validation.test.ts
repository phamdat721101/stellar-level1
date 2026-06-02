import { describe, expect, it } from "vitest";
import {
  amountSchema,
  memoSchema,
  sendPaymentInputSchema,
  stellarAddressSchema,
} from "../validation";
import { formatXlm, truncateAddress } from "../utils";

const VALID_ADDR = "GBZXN7PIRZGNMHGA7MUUUF4GWPY5AYPV6LY4UV2GL6VJGIQRXFDNMADI";

describe("stellarAddressSchema", () => {
  it("accepts a 56-char G address", () => {
    expect(stellarAddressSchema.safeParse(VALID_ADDR).success).toBe(true);
  });

  it("rejects wrong prefix", () => {
    const bad = "M" + VALID_ADDR.slice(1);
    expect(stellarAddressSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects wrong length", () => {
    expect(stellarAddressSchema.safeParse(VALID_ADDR.slice(0, 55)).success).toBe(false);
  });

  it("rejects lowercase characters", () => {
    expect(stellarAddressSchema.safeParse(VALID_ADDR.toLowerCase()).success).toBe(false);
  });
});

describe("amountSchema", () => {
  it("accepts integer amounts", () => {
    expect(amountSchema.safeParse("10").success).toBe(true);
  });

  it("accepts up to 7 decimal places", () => {
    expect(amountSchema.safeParse("0.1234567").success).toBe(true);
  });

  it("rejects 8 decimal places", () => {
    expect(amountSchema.safeParse("0.12345678").success).toBe(false);
  });

  it("rejects zero", () => {
    expect(amountSchema.safeParse("0").success).toBe(false);
  });

  it("rejects negatives", () => {
    expect(amountSchema.safeParse("-1").success).toBe(false);
  });

  it("rejects non-numeric input", () => {
    expect(amountSchema.safeParse("abc").success).toBe(false);
  });
});

describe("memoSchema", () => {
  it("accepts empty string", () => {
    expect(memoSchema.safeParse("").success).toBe(true);
  });

  it("accepts a 28-byte ASCII memo", () => {
    expect(memoSchema.safeParse("a".repeat(28)).success).toBe(true);
  });

  it("rejects > 28 bytes", () => {
    expect(memoSchema.safeParse("a".repeat(29)).success).toBe(false);
  });

  it("rejects multibyte memos that exceed 28 bytes", () => {
    // 10 emoji × 4 bytes = 40 bytes
    expect(memoSchema.safeParse("🚀".repeat(10)).success).toBe(false);
  });
});

describe("sendPaymentInputSchema", () => {
  it("accepts a valid payment payload", () => {
    expect(
      sendPaymentInputSchema.safeParse({
        destination: VALID_ADDR,
        amount: "1.5",
        memo: "Hello",
      }).success,
    ).toBe(true);
  });

  it("rejects when any field is invalid", () => {
    expect(
      sendPaymentInputSchema.safeParse({
        destination: VALID_ADDR,
        amount: "0",
        memo: "",
      }).success,
    ).toBe(false);
  });
});

describe("truncateAddress", () => {
  it("returns ellipsised form for long addresses", () => {
    expect(truncateAddress(VALID_ADDR)).toBe("GBZX…MADI");
  });

  it("returns the original for short strings", () => {
    expect(truncateAddress("ABC")).toBe("ABC");
  });
});

describe("formatXlm", () => {
  it("trims trailing zeros", () => {
    expect(formatXlm("1.5000000")).toBe("1.5");
  });

  it("formats integer with thousands separators", () => {
    expect(formatXlm("1000000")).toBe("1,000,000");
  });

  it("returns 0 for invalid input", () => {
    expect(formatXlm("not-a-number")).toBe("0");
  });
});
