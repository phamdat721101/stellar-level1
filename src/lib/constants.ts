/**
 * Centralised, validated config. Every Stellar-facing module reads from here —
 * never from process.env directly — so we have one place to swap testnet/mainnet.
 */

const HORIZON_URL = process.env.NEXT_PUBLIC_HORIZON_URL ?? "https://horizon-testnet.stellar.org";

const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ?? "Test SDF Network ; September 2015";

const NETWORK = process.env.NEXT_PUBLIC_NETWORK ?? "TESTNET";

const EXPLORER_BASE =
  process.env.NEXT_PUBLIC_EXPLORER_BASE ?? "https://stellar.expert/explorer/testnet";

/** Stroops per operation. 100_000 stroops = 0.01 XLM — Stellar-recommended. */
const BASE_FEE = "100000";

/** Seconds the user has to sign a built transaction before it expires. */
const TX_TIMEOUT_SECONDS = 300;

/** Default page size when listing payments. */
const HISTORY_LIMIT = 10;

/** Polling cadence (ms) for Freighter account/network change watcher. */
const WALLET_WATCH_INTERVAL_MS = 3000;

export const config = {
  HORIZON_URL,
  NETWORK_PASSPHRASE,
  NETWORK,
  EXPLORER_BASE,
  BASE_FEE,
  TX_TIMEOUT_SECONDS,
  HISTORY_LIMIT,
  WALLET_WATCH_INTERVAL_MS,
} as const;
