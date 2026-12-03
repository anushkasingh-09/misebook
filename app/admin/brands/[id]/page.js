import { notFound } from 'next/navigation';
import { needAdmin } from '../../../../lib/guard.js'; import { Brands, Categories } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { BrandEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P({ params }) { const u = await needAdmin(); const b = await Brands.get(params.id); if (!b) notFound(); const cats = await Categories.find({ brandId: b.id }, { order: '"order" asc' });
  return <div><Nav user={u} active="/admin/brands" /><Page eyebrow="Brand" title={b.name}><BrandEditor brand={{ id: b.id, name: b.name, hasPin: !!b.pinHash }} categories={cats} /></Page></div>; }
