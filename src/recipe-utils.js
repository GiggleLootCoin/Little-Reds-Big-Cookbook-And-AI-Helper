const FRACTIONS = { '½': 0.5, '⅓': 1/3, '⅔': 2/3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };

function parseAmount(value) {
  const text = value.trim();
  if (FRACTIONS[text] !== undefined) return FRACTIONS[text];
  const compactMixed = text.match(/^(\d+)([½⅓⅔¼¾⅛⅜⅝⅞])$/);
  if (compactMixed) return Number(compactMixed[1]) + FRACTIONS[compactMixed[2]];
  if (/^\d+\s+\d+\/\d+$/.test(text)) {
    const [whole, fraction] = text.split(/\s+/);
    const [numerator, denominator] = fraction.split('/').map(Number);
    return denominator ? Number(whole) + numerator / denominator : NaN;
  }
  if (/^\d+\/\d+$/.test(text)) {
    const [numerator, denominator] = text.split('/').map(Number);
    return denominator ? numerator / denominator : NaN;
  }
  return Number(text);
}

export function scaledIngredient(line, baseServings, targetServings) {
  if (!Number.isFinite(baseServings) || baseServings <= 0 || !Number.isFinite(targetServings) || targetServings <= 0) return line;
  const match = String(line).match(/^(\d+\s+\d+\/\d+|\d+\s*[½⅓⅔¼¾⅛⅜⅝⅞]|\d+\/\d+|\d+(?:\.\d+)?|[½⅓⅔¼¾⅛⅜⅝⅞])(\s+.*)$/);
  if (!match) return line;
  const amount = parseAmount(match[1]);
  if (!Number.isFinite(amount)) return line;
  const scaled = Math.round(amount * targetServings / baseServings * 100) / 100;
  const display = Number.isInteger(scaled) ? String(scaled) : String(scaled).replace(/0+$/, '').replace(/\.$/, '');
  return display + match[2];
}
