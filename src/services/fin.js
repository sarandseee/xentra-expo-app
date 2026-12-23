export function normalizeFIN(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

export function validateSingaporeFIN(value, { checksum = false } = {}) {
  const fin = normalizeFIN(value);
  if (!/^[FGST]\d{7}[A-Z]$/.test(fin)) return false;
  if (!checksum) return true;
  const weights = [2, 7, 6, 5, 4, 3, 2];
  const offset = 'GT'.includes(fin[0]) ? 4 : 0;
  const total = weights.reduce((sum, weight, i) => sum + weight * Number(fin[i + 1]), offset);
  const letters = 'FG'.includes(fin[0]) ? 'XWUTRQPNMLK' : 'JZIHGFEDCBA';
  return fin[8] === letters[total % 11];
}

export function maskFIN(value) {
  const fin = normalizeFIN(value);
  return validateSingaporeFIN(fin) ? fin[0] + '****' + fin.slice(-4) : '';
}
