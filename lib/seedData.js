import bcrypt from 'bcryptjs';
import { Users, Brands, Categories, Ingredients, SubRecipes, Dishes, ChefTests } from './repo.js';
import { norm, exactConvert } from './units.js';

const line = (name, qty, unit) => {
  const n = exactConvert(qty, unit);
  return { name, nameKey: norm(name), qty: qty == null ? null : String(qty), unit: unit ?? null, normQty: n?.normQty ?? null, normUnit: n?.normUnit ?? null, errors: [], unmatched: false };
};

export async function ensureSeed() {
  if ((await Users.count({ role: 'admin' })) > 0) return;
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@misebook.local').toLowerCase();
  const pw = process.env.SEED_ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? null : 'admin-sample-123');
  if (!pw) { console.warn('No admin seeded: set SEED_ADMIN_PASSWORD'); return; }
  await Users.insert({ email, name: 'Admin', role: 'admin', passwordHash: await bcrypt.hash(pw, 12) });
  console.log(`Seeded admin ${email}`);
  const sample = process.env.SEED_SAMPLE ? process.env.SEED_SAMPLE === '1' : process.env.NODE_ENV !== 'production';
  if (sample) await seedSample();
}

export async function seedSample() {
  const kampai = await Brands.insert({ name: 'Sample Kampai', slug: 'sample-kampai', isSample: true });
  const basque = await Brands.insert({ name: 'Sample Basque', slug: 'sample-basque', isSample: true });
  const cat = async (b, name, order) => Categories.insert({ brandId: b.id, name, order, isSample: true });
  const [kSoups, kApps, kMains] = [await cat(kampai, 'Soups', 0), await cat(kampai, 'Appetizers', 1), await cat(kampai, 'Mains', 2)];
  const [bApps, bSalads] = [await cat(basque, 'Appetizers', 0), await cat(basque, 'Salads', 1)];

  const ing = async (name, section, purchaseUnit, packSize, rate, yieldPct) =>
    Ingredients.insert({ name, nameKey: norm(name), section, purchaseUnit, packSize, rate, yieldPct, isSample: true,
      flags: [rate == null || packSize == null || yieldPct == null ? 'needs-review' : null].filter(Boolean) });
  await ing('Chicken thigh, boneless', 'PERISHABLE', 'KG', null, 320, 0.9);
  await ing('Rice flour', 'PROVISION STORE', 'KG', 1, 90, 1);
  await ing('Corn starch', 'PROVISION STORE', 'KG', 1, 70, 1);
  await ing('Soy sauce', 'PROVISION STORE', 'LTR', null, 180, null);
  await ing('Ginger, grated', 'DAILY BAZAAR', 'KG', null, null, 0.8);
  await ing('Garlic', 'DAILY BAZAAR', 'KG', null, 150, 0.85);
  await ing('Frying oil', 'PROVISION STORE', 'LTR', 15, 1950, 1);
  await ing('Lemon, wedged', 'DAILY BAZAAR', 'NO', null, 4, null);
  await ing('Miso paste', 'PROVISION STORE', 'KG', null, 600, 1);
  await ing('Firm tofu', 'PERISHABLE', 'KG', null, 220, 0.95);
  await ing('Edamame', 'PERISHABLE', 'KG', null, 410, 0.9);
  await ing('Sweet corn', 'DAILY BAZAAR', 'KG', null, 90, 0.7);

  await SubRecipes.insert({ name: 'Soy Glaze', nameKey: 'soy glaze', brandId: kampai.id, category: 'Sauces', kind: 'sauce', isSample: true,
    lines: [line('Soy sauce', 200, 'ML'), line('Sugar', 100, 'GM'), line('Mirin', 0.2, 'LTR')], steps: [{ text: 'Simmer until it coats a spoon.' }, { text: 'Cool and keep chilled.' }] });
  await SubRecipes.insert({ name: 'Teriyaki Sauce', nameKey: 'teriyaki sauce', brandId: kampai.id, category: 'Sauces', kind: 'sauce', isSample: true,
    lines: [line('Soy sauce', 300, 'ML'), line('Mirin', 300, 'ML'), line('Sugar', 120, 'GM')], steps: [] });

  const dish = async (brand, category, name, lines, steps, extra = {}) => Dishes.insert({
    name, nameKey: norm(name), brandId: brand.id, categoryId: category.id, status: 'published', isSample: true,
    lines: lines.map((l) => line(...l)), steps: steps.map((text) => ({ text })), plating: {}, photos: [], ...extra });

  const fried = await dish(basque, bApps, 'Basque Fried Chicken',
    [['Chicken thigh, boneless', 500, 'GM'], ['Rice flour', 40, 'GM'], ['Corn starch', 20, 'GM'], ['Soy sauce', 30, 'ML'], ['Ginger, grated', 15, 'GM'], ['Garlic', 10, 'GM'], ['Frying oil', 2, 'LTR'], ['Lemon, wedged', 1, 'PC']],
    [], { photos: [{ id: 'sample-photo-1', url: '/img/fried-chicken.jpg', source: 'Sample placeholder image (reference, not this kitchen)', kind: 'reference', state: 'confirmed' }],
    plating: { notes: 'Pile off-centre on a warm plate. Lemon wedge at two o\'clock, cabbage threads to the side, never under the chicken.', concepts: [{ url: '/img/plating-concept.jpg', label: 'AI-generated plating concept' }] } });
  await ChefTests.insert({ dishId: fried.id, status: 'enriched', isSample: true, method: [
    'Marinate the chicken in soy, ginger and garlic for 30 minutes, refrigerated.',
    'Coat evenly with rice flour and corn starch. Rest 5 minutes so the crust hydrates.',
    'Fry at 170°C until golden and the core reaches 74°C, about 4-5 minutes. Rest on a rack.',
    'Second fry at 190°C for 60-90 seconds. Season, plate with lemon.'],
    plating: { steps: ['Warm the plate.', 'Pile chicken off-centre.', 'Lemon wedge at two o\'clock.'], placement: 'Cabbage threads to the side.', garnish: 'Lemon.' } });
  await dish(kampai, kSoups, 'Miso Soup with Tofu', [['Miso paste', 0.015, 'KG'], ['Firm tofu', 100, 'GM'], ['Dashi', 400, 'ML'], ['Spring onion', 10, 'GM'], ['Wakame', 2, 'GM'], ['Water', 200, 'ML'], ['Sesame', 1, 'GM']],
    ['Warm the dashi, do not boil.', 'Dissolve miso through a sieve.', 'Add tofu and wakame, serve at once.']);
  await dish(kampai, kApps, 'Chicken Gyoza', [['Chicken mince', 300, 'GM'], ['Cabbage', 150, 'GM'], ['Gyoza wrappers', 30, 'NO'], ['Garlic', 10, 'GM'], ['Ginger, grated', 10, 'GM'], ['Soy sauce', 15, 'ML'], ['Sesame oil', 5, 'ML'], ['Spring onion', 20, 'GM'], ['Salt', null, null]],
    ['Mix filling and rest 15 minutes.', 'Fill and pleat wrappers.', 'Pan-fry, add water, cover and steam, then crisp.']);
  await dish(kampai, kSoups, 'Sweet Corn Soup', [['Sweet corn', 0.25, 'KG'], ['Sweet corn, cream style', 0.35, 'KG'], ['Carrot', 0.04, 'KG'], ['Beans', 0.04, 'KG'], ['Stock', 1, 'LTR']], []);
  await dish(kampai, kMains, 'Pork Tonkatsu', [['Pork loin', 180, 'GM'], ['Panko', 40, 'GM'], ['Egg', 1, 'NO'], ['Flour', 20, 'GM'], ['Frying oil', 1, 'LTR'], ['Cabbage', 60, 'GM'], ['Tonkatsu sauce', 30, 'ML'], ['Salt', null, null], ['Pepper', null, null], ['Lemon', 1, 'NO'], ['Mustard', 5, 'GM']], []);
  await dish(basque, bSalads, 'Quinoa Edamame Salad', [['Quinoa', 80, 'GM'], ['Edamame', 60, 'GM'], ['Cucumber', 50, 'GM'], ['Lemon, wedged', 1, 'PC'], ['Olive oil', 15, 'ML']],
    ['Cook and cool the quinoa.', 'Toss everything with lemon and oil.']);
  await Dishes.insert({ name: 'Untitled dish 142', nameKey: 'untitled dish 142', brandId: kampai.id, status: 'draft', isSample: true, lines: [], steps: [], plating: {}, photos: [], flags: ['empty-template'] });

  const chef = await Users.insert({ email: 'chef@sample.local', name: 'A. Chef (sample)', role: 'chef', isSample: true, passwordHash: await bcrypt.hash('chef-sample-123', 12), brandIds: [kampai.id, basque.id] });
  console.log('Seeded sample brands, dishes and chef account chef@sample.local');
  return chef;
}
