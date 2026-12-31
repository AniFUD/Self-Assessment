/**
 * Exact integer kobo arithmetic utilities for Nigerian Naira (NGN, ₦).
 * 1 ₦ = 100 kobo. Half-up rounding is enforced on percentage operations.
 */

export type Kobo = number;

export function nairaToKobo(amount: number | string): Kobo {
  if (typeof amount === "number") {
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100);
  }
  const cleaned = amount.replaceAll(",", "").replaceAll("₦", "").trim();
  if (!cleaned) return 0;
  const negative = cleaned.startsWith("-");
  const unsigned = negative ? cleaned.slice(1).trim() : cleaned;
  if (!/^\d+(\.\d*)?$/.test(unsigned)) return 0;

  const [wholePart = "0", fracPart = ""] = unsigned.split(".");
  const whole = Number.parseInt(wholePart, 10);
  if (!Number.isFinite(whole)) return 0;

  const paddedFrac = (fracPart + "000").slice(0, 3);
  let koboFrac = Number.parseInt(paddedFrac.slice(0, 2), 10);
  const thirdDigit = Number.parseInt(paddedFrac.slice(2, 3), 10);
  if (thirdDigit >= 5) {
    koboFrac += 1;
  }

  const total = whole * 100 + koboFrac;
  return negative ? -total : total;
}

export function koboToNaira(kobo: Kobo): number {
  if (!Number.isFinite(kobo)) return 0;
  return kobo / 100;
}

/**
 * Exact integer percentage with half-up rounding: roundHalfUp(kobo * ratePercent / 100).
 */
export function percentOfKobo(kobo: Kobo, ratePercent: number): Kobo {
  if (!Number.isFinite(kobo) || !Number.isFinite(ratePercent) || kobo === 0 || ratePercent === 0) {
    return 0;
  }
  const sign = kobo < 0 ? -1 : 1;
  const absKobo = Math.abs(Math.trunc(kobo));
  const scaled = absKobo * ratePercent;
  const rounded = Math.floor((scaled + 50) / 100);
  return sign * rounded;
}

export function sumKobo(values: readonly Kobo[]): Kobo {
  let total = 0;
  for (const v of values) {
    if (Number.isFinite(v)) total += Math.trunc(v);
  }
  return total;
}

/**
 * Formats integer kobo as signed comma-separated Naira with 2 decimals (e.g. "-1,207,500.00").
 */
export function formatKobo(kobo: Kobo): string {
  const safe = Number.isFinite(kobo) ? Math.trunc(kobo) : 0;
  const negative = safe < 0;
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  const wholeFormatted = new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 0,
  }).format(whole);
  return `${negative ? "-" : ""}${wholeFormatted}.${frac}`;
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
