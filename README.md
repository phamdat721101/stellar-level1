# StellarPay Lite

A minimal, production-quality Stellar **testnet** payment dApp built for
**Stellar Journey to Mastery — Level 1 (White Belt)**.

Connect your Freighter wallet, view your XLM balance, send a payment to any
account, and watch recent activity refresh in real time.

> Stack: Next.js 14 · TypeScript (strict) · Tailwind CSS · Stellar SDK ·
> Freighter API · Zod · Vitest. Dark mode only. Zero backend.

---

## Features

- 🔌 **Freighter wallet** connect / disconnect with silent session restore
- 🛡 **Network awareness** — non-blocking warning if Freighter isn't on Testnet
- 💰 **Live XLM balance** with refresh and a friendly "fund via Friendbot" hint for unfunded accounts
- 📤 **Send XLM** with destination + amount + optional 28-byte text memo,
  Zod-validated client-side and SDK-validated at build time
- 📜 **Recent activity** — payments and account-creations, direction-aware,
  with Stellar Expert deep links
- ✅ **Transaction feedback** — success hash with copy + explorer link, or a
  normalised error message (`op_underfunded`, `op_no_destination`, …)
- 🧪 **Lean tests** — 34 service-layer unit tests (validation, error mapping,
  XDR round-trip)

## Architecture

Clean SOLID separation, no SDK calls leak into UI:

```
UI components
   │  ↓ depend on
React hooks   (useWallet · useBalance · useSendPayment · usePaymentHistory)
   │  ↓ depend on
Service layer (walletService · horizon · transactions · errors · validation)
   │  ↓ wraps
Stellar SDK + Freighter API
```

Every async service returns a `Result<T> = { ok: true, value } | { ok: false, error }`
discriminated union — there are no thrown exceptions across module boundaries.

```
src/
├─ app/                  # Next.js App Router (layout, page, globals)
├─ components/           # Presentational components + tiny UI primitives
│   └─ ui/               # button, input, card, label, alert
├─ hooks/                # useWallet, useBalance, useSendPayment, usePaymentHistory
└─ lib/
    ├─ constants.ts      # All env config in one place
    ├─ result.ts         # Result<T> + ok/err helpers
    ├─ utils.ts          # cn, truncateAddress, formatXlm, explorerUrl
    ├─ validation.ts     # Zod schemas (address, amount, memo)
    └─ stellar/          # wallet, horizon, transactions, errors
```

## Prerequisites

- **Node.js ≥ 18.18** (built and tested with Node 23)
- **Freighter** browser extension — install from
  [freighter.app](https://freighter.app), set the network to **Testnet**
- A **funded testnet account** — fund any address from the
  [Stellar Lab Friendbot](https://lab.stellar.org/account/fund)

## Local development

```bash
# 1. Install
npm install

# 2. (optional) copy env example — defaults already point to public Testnet
cp .env.example .env.local

# 3. Run dev server
npm run dev
# → http://localhost:3000
```

## Scripts

| Command            | Purpose                                 |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Start Next.js dev server                |
| `npm run build`    | Production build                        |
| `npm run start`    | Run the production build locally        |
| `npm run lint`     | ESLint (Next.js core-web-vitals config) |
| `npm run typecheck`| `tsc --noEmit` against strict TS config |
| `npm run test`     | Vitest service-layer tests (34 tests)   |
| `npm run format`   | Prettier with Tailwind plugin           |

## Environment variables

Defaults are correct for public Stellar Testnet — no `.env.local` is needed
unless you want to override. All variables are public (`NEXT_PUBLIC_*`); none
contain secrets.

| Variable                          | Default                              | Purpose                          |
| --------------------------------- | ------------------------------------ | -------------------------------- |
| `NEXT_PUBLIC_HORIZON_URL`         | `https://horizon-testnet.stellar.org`| Horizon REST endpoint            |
| `NEXT_PUBLIC_NETWORK_PASSPHRASE`  | `Test SDF Network ; September 2015`  | Sign+submit network passphrase   |
| `NEXT_PUBLIC_NETWORK`             | `TESTNET`                            | Logical name shown in the banner |
| `NEXT_PUBLIC_EXPLORER_BASE`       | `https://stellar.expert/explorer/testnet` | Explorer link base       |

## Deploy (Vercel — one click)

1. Push this repository to GitHub.
2. On [vercel.com/new](https://vercel.com/new), import the repo.
3. Vercel auto-detects Next.js — accept the defaults.
4. (Optional) add the env vars above if you want to switch to Mainnet.

No backend, no database, no extra config.

## Screenshots

> Capture these from the running app and drop them into `docs/`. Filenames
> referenced below match the layout used here.

| What                       | File                          |
| -------------------------- | ----------------------------- |
| Wallet connected state     | `docs/connected.png`          |
| Balance displayed          | `docs/balance.png`            |
| Successful testnet payment | `docs/tx-success.png`         |
| Recent activity / result   | `docs/history.png`            |

## Level 1 — White Belt submission mapping

| Requirement                                          | Implementation                                     |
| ---------------------------------------------------- | -------------------------------------------------- |
| Freighter wallet setup (Testnet)                     | `lib/stellar/wallet.ts` (`freighterWallet`)        |
| Wallet **connect**                                   | `WalletButton` → `useWallet.connect`               |
| Wallet **disconnect**                                | `WalletButton` → `useWallet.disconnect`            |
| Fetch connected wallet's XLM **balance**             | `lib/stellar/horizon.ts#getXlmBalance` via `useBalance` |
| **Display balance** clearly                          | `BalanceCard`                                      |
| Send XLM transaction on **testnet**                  | `lib/stellar/transactions.ts#buildPaymentTransaction` + `useSendPayment` |
| Show **success / failure** + tx hash                 | `TxResult` + `lib/stellar/errors.ts#normalizeStellarError` |
| Public **GitHub repo + README** with screenshots     | This file + `docs/`                                |

## Notes & design decisions

- **Disconnect**: Freighter has no native "disconnect" RPC. The app-side
  disconnect clears local state and forces a fresh `requestAccess` next time.
  To fully revoke, remove the app from Freighter's allow list inside the
  extension.
- **Network warning is non-blocking**: switching Freighter to Mainnet shows a
  banner but doesn't disable Send — the Stellar SDK passphrase mismatch will
  refuse the wrong-network signature anyway.
- **Memo limit**: `Memo.text` is capped at 28 bytes by the protocol; the form
  enforces this against UTF-8 byte length, not character count.
- **Bundle size**: the Stellar SDK is the dominant import (~250 KB gzipped).
  Sodium-native is aliased to `false` in `next.config.mjs` because Freighter
  performs all signing — no Node-only signing code is needed in the browser.

## License

MIT
