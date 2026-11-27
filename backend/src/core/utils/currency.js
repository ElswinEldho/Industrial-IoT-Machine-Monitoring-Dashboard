/**
 * Generic numeric/money calculation helpers using integer minor units (cents).
 */
export function toMinorUnits(amount) {
  return Math.round(Number(amount) * 100);
}

export function fromMinorUnits(minorUnits) {
  return Number((minorUnits / 100).toFixed(2));
}

export function roundDecimal(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}
