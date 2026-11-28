import { needAdmin } from '../../../../lib/guard.js';
import { Brands, Categories } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { DishEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin(); const brands = await Brands.find({}, { order: 'name asc' }); const categories = await Categories.find({});
  return <div><Nav user={u} active="/admin/dishes" /><Page eyebrow="New draft" title="New dish"><DishEditor dish={{ name: '', brandId: brands[0]?.id, categoryId: '', status: 'draft', lines: [], steps: [], plating: { notes: '' } }} brands={brands} categories={categories} /></Page></div>; }
