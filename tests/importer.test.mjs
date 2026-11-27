import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { xlsxGrids, buildPlan, parseSheetUrl, findCycles } from '../lib/importer.js';
const plan = buildPlan(xlsxGrids(fs.readFileSync(new URL('./sample-recipes.xlsx', import.meta.url))));
const dish = (n) => plan.dishes.find((d) => d.name === n);
test('strict sheet URL parsing', () => {
  assert.ok(parseSheetUrl('https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0'));
  for (const bad of ['http://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz', 'https://evil.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz', 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz']) assert.equal(parseSheetUrl(bad), null);
});
test('blocks parse and names are trimmed', () => { assert.equal(plan.dishes.length, 3); assert.equal(dish('Sample Chilli Paneer').lines[0].name, 'Paneer'); assert.equal(dish('Sample Chilli Paneer').category, 'MAIN COURSE'); });
test('qty/unit column order is detected per block', () => { const l = dish('Sample Reversed Columns Dish').lines[0]; assert.equal(dish('Sample Reversed Columns Dish').columnOrder, 'unit-qty'); assert.equal(l.qty, '120'); assert.equal(l.unit, 'GM'); });
test('formula errors are preserved with their cell, never zero', () => { const l = dish('Sample Reversed Columns Dish').lines[1]; assert.equal(l.qty, null); assert.equal(l.errors[0].raw, '#REF!'); assert.match(l.errors[0].cell, /^Dishes!D\d+$/); assert.ok(plan.flagged.some((f) => f.issue === 'formula-error')); });
test('empty templates become drafts', () => { assert.equal(dish('Sample Empty Template').status, 'draft'); });
test('sauce sheet is a sub-recipe with method text', () => { assert.equal(plan.subRecipes.length, 1); assert.match(plan.subRecipes[0].methodText.join(' '), /Simmer/); });
test('lines match master and sub-recipes', () => { const l = dish('Sample Chilli Paneer').lines; assert.equal(l[0].match, 'ingredient'); assert.equal(l[3].match, 'sub-recipe'); });
test('master ingredients keep blanks as null', () => { const salt = plan.ingredients.find((i) => i.name === 'Salt'); assert.equal(salt.rate, null); assert.ok(salt.flags.includes('needs-review')); });
test('existing dishes collide instead of being overwritten', () => { const p = buildPlan(xlsxGrids(fs.readFileSync(new URL('./sample-recipes.xlsx', import.meta.url))), { existing: { dishes: [{ nameKey: 'sample chilli paneer' }], subs: [], ings: [] } }); assert.ok(p.collisions.some((c) => c.type === 'exists')); });
test('sub-recipe cycles are detected', () => { const a = { nameKey: 'a', lines: [{ match: 'sub-recipe', nameKey: 'b' }] }, b = { nameKey: 'b', lines: [{ match: 'sub-recipe', nameKey: 'a' }] }; assert.equal(findCycles([a, b]).length, 1); });
