import { needAdmin } from '../../../../lib/guard.js'; import { Brands } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { Foot, Crumbs } from '../../../../components/Shell.js'; import { ChefForm } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin(); const brands = await Brands.find({}, { order: 'name asc' });
  return <div><Nav user={u} active="/admin/chefs" /><Page eyebrow="Invite a chef" title="They see only their brands" sub="Assign brands. A one-time temporary password is shown after creating the account."><Crumbs items={[{ href: '/admin/chefs', label: '← Chefs' }, { label: 'Invite' }]} /><ChefForm brands={brands} /></Page><Foot /></div>; }
