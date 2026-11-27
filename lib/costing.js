import { exactConvert, baseOfPurchaseUnit } from './units.js';
// Cost per exact base unit (KG or LTR) for an ingredient, or null when anything is unconfirmed or blank.
export function costPerBase(ing) {
  if (!ing || ing.basis === 'unconfirmed') return null;
  if (ing.rate == null || ing.yieldPct == null) return null;
  const base = baseOfPurchaseUnit(ing.purchaseUnit);
  if (!base) return null;
  let perUnit;
  if (ing.basis === 'per_unit') perUnit = ing.rate;
  else { if (!ing.packSize) return null; perUnit = ing.rate / ing.packSize; }
  return { base, perBase: perUnit / ing.yieldPct };
}
export function costDish(dish, ingById) {
  let total = 0; const uncosted = [];
  for (const l of dish.lines) {
    const ing = l.ingredient ? ingById.get(String(l.ingredient)) : null;
    const c = costPerBase(ing);
    const q = exactConvert(l.qty, l.unit);
    if (!c || !q || q.normUnit !== c.base) { uncosted.push(l.name); continue; }
    total += q.normQty * c.perBase;
  }
  const status = uncosted.length === 0 && dish.lines.length ? 'costed' : uncosted.length === dish.lines.length ? 'not_costed' : 'partial';
  return { status, total: status === 'not_costed' ? null : +total.toFixed(2), uncosted };
}
