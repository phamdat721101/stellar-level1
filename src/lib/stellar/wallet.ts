import {
  WatchWalletChanges,
  getAddress,
  getNetworkDetails,
  isAllowed,
  isConnected,
  requestAccess,
  setAllowed,
  signTransaction,
} from "@stellar/freighter-api";
import { config } from "@/lib/constants";
import { err, ok, type Result } from "@/lib/result";
import { normalizeStellarError } from "./errors";

export type WalletSession = {
  address: string;
  network: string;
  networkPassphrase: string;
};

export type WalletChangeEvent = WalletSession;

/** Freighter returns errors as `{ code, message, ext? }`. We surface only the string. */
function freighterErrToString(e: { message?: string } | undefined, fallback: string): string {
  return e?.message?.trim() || fallback;
}

/**
 * Abstract wallet contract — the rest of the app depends on this interface,
 * not on freighter-api. Swap in a different wallet (Albedo, Lobstr, …) by
 * implementing `WalletService` and providing it.
 */
export interface WalletService {
  isAvailable(): Promise<boolean>;
  /** Prompts the user to authorize the app and returns the active session. */
  connect(): Promise<Result<WalletSession>>;
  /** Returns the active session if previously authorized; null if not. */
  getCurrent(): Promise<Result<WalletSession | null>>;
  /** Asks the wallet to sign an XDR for the configured network. */
  signXdr(xdr: string, address: string): Promise<Result<string>>;
  /** Subscribe to address/network changes. Returns an unsubscribe fn. */
  watchChanges(cb: (e: WalletChangeEvent) => void): () => void;
}

async function safeIsConnected(): Promise<boolean> {
  try {
    const res = await isConnected();
    return res.isConnected === true;
  } catch {
    return false;
  }
}

async function readSession(): Promise<Result<WalletSession>> {
  const addrRes = await getAddress();
  if (addrRes.error) return err(freighterErrToString(addrRes.error, "Failed to read address."));
  if (!addrRes.address) return err("No account selected in Freighter.");

  const netRes = await getNetworkDetails();
  if (netRes.error) return err(freighterErrToString(netRes.error, "Failed to read network."));

  return ok({
    address: addrRes.address,
    network: netRes.network,
    networkPassphrase: netRes.networkPassphrase,
  });
}

export const freighterWallet: WalletService = {
  async isAvailable() {
    return safeIsConnected();
  },

  async connect() {
    if (!(await safeIsConnected())) {
      return err("Freighter is not installed. Install it from freighter.app and refresh.");
    }
    try {
      const allowedRes = await isAllowed();
      if (!allowedRes.isAllowed) {
        const grant = await setAllowed();
        if (!grant.isAllowed) return err("Freighter access was not granted.");
      }
      const access = await requestAccess();
      if (access.error) return err(freighterErrToString(access.error, "Access denied."));
      if (!access.address) return err("No account selected in Freighter.");

      const netRes = await getNetworkDetails();
      if (netRes.error) return err(freighterErrToString(netRes.error, "Failed to read network."));

      return ok({
        address: access.address,
        network: netRes.network,
        networkPassphrase: netRes.networkPassphrase,
      });
    } catch (e) {
      return err(normalizeStellarError(e));
    }
  },

  async getCurrent() {
    if (!(await safeIsConnected())) return ok(null);
    try {
      const allowedRes = await isAllowed();
      if (!allowedRes.isAllowed) return ok(null);
      const session = await readSession();
      if (!session.ok) return ok(null);
      return ok(session.value);
    } catch (e) {
      return err(normalizeStellarError(e));
    }
  },

  async signXdr(xdr, address) {
    try {
      const res = await signTransaction(xdr, {
        networkPassphrase: config.NETWORK_PASSPHRASE,
        address,
      });
      if (res.error) return err(freighterErrToString(res.error, "Signing was rejected."));
      if (!res.signedTxXdr) return err("Wallet returned no signed transaction.");
      return ok(res.signedTxXdr);
    } catch (e) {
      return err(normalizeStellarError(e));
    }
  },

  watchChanges(cb) {
    const watcher = new WatchWalletChanges(config.WALLET_WATCH_INTERVAL_MS);
    watcher.watch((change) => {
      if (change.address) {
        cb({
          address: change.address,
          network: change.network,
          networkPassphrase: change.networkPassphrase,
        });
      }
    });
    return () => watcher.stop();
  },
};
