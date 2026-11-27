export function toIsoString(date = new Date()) {
  const parsed = date instanceof Date ? date : new Date(date);
  return parsed.toISOString();
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function isExpired(expiresAt) {
  return new Date(expiresAt).getTime() <= Date.now();
}
