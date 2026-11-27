// Verified, exact conversions only. Packs, tins, bottles, counts and anything needing density or piece weight are never converted.
export const CONVERSIONS = [
  { alias: ['kg', 'kgs', 'kilo'], base: 'KG', factor: 1 },
  { alias: ['g', 'gm', 'gms', 'gram', 'grams'], base: 'KG', factor: 0.001 },
  { alias: ['ltr', 'lt', 'l', 'liter', 'litre', 'lts'], base: 'LTR', factor: 1 },
  { alias: ['ml', 'mls'], base: 'LTR', factor: 0.001 },
];
export const NON_CONVERTIBLE = ['pk', 'pkt', 'pack', 'tn', 'tin', 'btl', 'bottle', 'no', 'nos', 'pcs', 'pc', 'piece', 'tsp', 'tbsp', 'cup'];
export const unitKey = (u) => String(u ?? '').trim().toLowerCase().replace(/\.$/, '');
export function exactConvert(qty, unit) {
  const n = typeof qty === 'number' ? qty : Number(String(qty ?? '').trim());
  if (!Number.isFinite(n)) return null;
  const c = CONVERSIONS.find((c) => c.alias.includes(unitKey(unit)));
  return c ? { normQty: +(n * c.factor).toPrecision(12), normUnit: c.base } : null;
}
export const baseOfPurchaseUnit = (u) => CONVERSIONS.find((c) => c.alias.includes(unitKey(u)))?.base ?? null;
export const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
