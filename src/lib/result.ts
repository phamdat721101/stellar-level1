/**
 * Discriminated-union Result type used by every service in this app.
 * Forces callers to handle the failure path explicitly — no thrown exceptions
 * cross service boundaries.
 */
export type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E = string>(error: E): Result<never, E> => ({ ok: false, error });
