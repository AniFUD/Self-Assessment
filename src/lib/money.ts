/**
 * Exact integer kobo arithmetic utilities for Nigerian Naira (NGN, ₦).
 * 1 ₦ = 100 kobo. Half-up rounding is enforced on percentage and ratio operations
 * via BigInt arithmetic to prevent binary floating-point drift.
 */

export type Kobo = number;

/**
 * Strips all non-numeric characters (letters, spaces, commas, symbols) from a raw input string.
 * When allowDecimal is true, permits at most a single decimal point.
 */
export function stripNumberFormatting(raw: string, allowDecimal = true): string {
  if (!raw) return "";
  if (!allowDecimal) {
    return raw.replace(/\D+/g, "");
  }
  const digitsAndDots = raw.replace(/[^0-9.]/g, "");
  const firstDot = digitsAndDots.indexOf(".");
  if (firstDot === -1) return digitsAndDots;
  const intPart = digitsAndDots.slice(0, firstDot);
  const fracPart = digitsAndDots.slice(firstDot + 1).replace(/\./g, "");
  return `${intPart}.${fracPart}`;
}

/**
 * Formats a numeric string with thousand-separator commas in real time for display
 * (e.g. "10000" -> "10,000", "10000.5" -> "10,000.5", "10000." -> "10,000.").
 */
export function formatNumericInputDisplay(raw: string, allowDecimal = true): string {
  const sanitized = stripNumberFormatting(raw, allowDecimal);
  if (!sanitized) return "";

  const dotIdx = allowDecimal ? sanitized.indexOf(".") : -1;
  const rawInt = dotIdx === -1 ? sanitized : sanitized.slice(0, dotIdx);
  const fracPart = dotIdx === -1 ? "" : sanitized.slice(dotIdx + 1);

  const normalizedInt =
    rawInt === "" ? "0" : rawInt.replace(/^0+(?=\d)/, "");
  const formattedInt = normalizedInt.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return dotIdx === -1 ? formattedInt : `${formattedInt}.${fracPart}`;
}

/**
 * Parses a Naira string (e.g. "1,250,000.50") or number into exact integer kobo.
 * Rejects NaN, Infinity, or negative values by returning 0 for invalid inputs.
 */
export function nairaToKobo(amount: string | number): Kobo {
  if (typeof amount === "number") {
    if (!Number.isFinite(amount) || amount < 0) return 0;
    return Math.round(amount * 100);
  }
  const cleaned = amount.replaceAll(",", "").replaceAll("₦", "").trim();
  if (!cleaned) return 0;
  const match = /^(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!match) return 0;
  const whole = Number.parseInt(match[1] ?? "0", 10);
  const fracRaw = (match[2] ?? "").slice(0, 3);
  if (!fracRaw) return whole * 100;
  if (fracRaw.length === 1) return whole * 100 + Number.parseInt(fracRaw, 10) * 10;
  if (fracRaw.length === 2) return whole * 100 + Number.parseInt(fracRaw, 10);
  // Half-up round on 3rd decimal digit
  const firstTwo = Number.parseInt(fracRaw.slice(0, 2), 10);
  const third = Number.parseInt(fracRaw.slice(2, 3), 10);
  return whole * 100 + firstTwo + (third >= 5 ? 1 : 0);
}

/**
 * Converts integer kobo to a Naira number (for display/compatibility only; never use for tax math).
 */
export function koboToNaira(kobo: Kobo): number {
  return kobo / 100;
}

/**
 * Computes exact half-up integer kobo for (valueKobo * numerator / denominator).
 * Uses BigInt internally to eliminate floating-point errors on large balances.
 */
export function ratioHalfUpKobo(
  valueKobo: Kobo,
  numerator: number,
  denominator: number,
): Kobo {
  if (
    !Number.isFinite(valueKobo) ||
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    valueKobo <= 0 ||
    numerator <= 0 ||
    denominator <= 0
  ) {
    return 0;
  }
  const v = BigInt(Math.trunc(valueKobo));
  const num = BigInt(Math.trunc(numerator));
  const den = BigInt(Math.trunc(denominator));
  const result = (2n * v * num + den) / (2n * den);
  return Number(result);
}

/**
 * Computes exact half-up integer kobo for a percentage (e.g. ratePercent = 21 -> 21%).
 */
export function percentOfKobo(amountKobo: Kobo, ratePercent: number): Kobo {
  return ratioHalfUpKobo(amountKobo, ratePercent, 100);
}

/**
 * Exact sum of integer kobo values.
 */
export function sumKobo(values: readonly Kobo[]): Kobo {
  let total = 0;
  for (const v of values) {
    total += Number.isFinite(v) ? Math.trunc(v) : 0;
  }
  return total;
}

/**
 * Formats integer kobo as comma-separated Naira with two decimal places (e.g. "-1,207,500.00").
 */
export function formatKobo(kobo: Kobo): string {
  const safe = Number.isFinite(kobo) ? Math.trunc(kobo) : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  const wholeStr = new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 0,
  }).format(whole);
  const fracStr = String(frac).padStart(2, "0");
  return `${negative ? "-" : ""}${wholeStr}.${fracStr}`;
}

/**
 * Formats integer kobo with Naira symbol, placing minus sign before ₦ (e.g. "-₦ 1,207,500.00").
 */
export function formatSignedNairaKobo(kobo: Kobo): string {
  const safe = Number.isFinite(kobo) ? Math.trunc(kobo) : 0;
  if (safe < 0) {
    return `-₦ ${formatKobo(Math.abs(safe))}`;
  }
  return `₦ ${formatKobo(safe)}`;
}
