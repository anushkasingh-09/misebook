import { needAdmin } from '../../../../lib/guard.js';
import Nav from '../../../../components/Nav.js'; import { Page } from '../../../../components/Ui.js'; import { NewIngredient } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P() { const u = await needAdmin();
  return <div><Nav user={u} active="/admin/ingredients" /><Page eyebrow="New" title="New ingredient" sub="Rates stay as recorded; the costing basis starts unconfirmed."><NewIngredient /></Page></div>; }
