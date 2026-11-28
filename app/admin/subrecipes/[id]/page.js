import { notFound } from 'next/navigation';
import { needAdmin } from '../../../../lib/guard.js'; import { Brands, SubRecipes } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { SubEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P({ params }) { const u = await needAdmin(); const s = await SubRecipes.get(params.id); if (!s) notFound(); const brands = await Brands.find({}, { order: 'name asc' });
  return <div><Nav user={u} active="/admin/subrecipes" /><Page eyebrow="Sub-recipe" title={s.name}><SubEditor sub={{ id: s.id, name: s.name, brandId: s.brandId || '', yieldQty: s.yieldQty ?? '', yieldUnit: s.yieldUnit || '', lines: s.lines || [], steps: s.steps || [] }} brands={brands} /></Page></div>; }
