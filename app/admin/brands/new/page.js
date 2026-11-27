import { needAdmin } from '../../../../lib/guard.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { Foot, Crumbs } from '../../../../components/Shell.js'; import { BrandEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin();
  return <div><Nav user={u} active="/admin/brands" /><Page eyebrow="Brand" title="New brand"><Crumbs items={[{ href: '/admin/brands', label: '← Brands' }, { label: 'New' }]} /><BrandEditor brand={{ id: null, name: '' }} categories={[]} /></Page><Foot /></div>; }
