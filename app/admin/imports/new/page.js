import { needAdmin } from '../../../../lib/guard.js';
import { Brands } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import ImportWizard from '../../../../components/ImportWizard.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin(); const brands = await Brands.find({}, { order: 'name asc' });
  return <div><Nav user={u} active="/admin/imports" /><Page eyebrow="Import" title="New import" sub="Two routes: upload .xlsx, or paste a Google Sheet link with tab and brand"><ImportWizard brands={brands} sa={process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || ''} /></Page></div>; }
