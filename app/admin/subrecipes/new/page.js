import { needAdmin } from '../../../../lib/guard.js'; import { Brands } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { SubEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin(); const brands = await Brands.find({}, { order: 'name asc' });
  return <div><Nav user={u} active="/admin/subrecipes" /><Page eyebrow="New" title="New sub-recipe"><SubEditor sub={{ name: '', brandId: '', yieldQty: '', yieldUnit: '', lines: [], steps: [] }} brands={brands} /></Page></div>; }
