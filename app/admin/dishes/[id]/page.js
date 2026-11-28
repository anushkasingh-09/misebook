import { notFound } from 'next/navigation';
import { needAdmin } from '../../../../lib/guard.js';
import { Dishes, Brands, Categories } from '../../../../lib/repo.js';
import { Photos } from '../../../../components/Forms.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { DishEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P({ params }) { const u = await needAdmin(); const d = await Dishes.get(params.id); if (!d) notFound();
  const brands = await Brands.find({}, { order: 'name asc' }); const categories = await Categories.find({});
  return <div><Nav user={u} active="/admin/dishes" /><Page eyebrow={d.status} title={d.name}><DishEditor dish={{ id: d.id, name: d.name, brandId: d.brandId, categoryId: d.categoryId || '', status: d.status, lines: d.lines || [], steps: d.steps || [], plating: d.plating || { notes: '' } }} brands={brands} categories={categories} photos={d.photos || []} /></Page></div>; }
