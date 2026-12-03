'use client';
import { useState } from 'react';
const csrf = () => (document.cookie.match(/mb_csrf=([^;]+)/) || [])[1] || '';
export async function api(url, method, body) {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json', 'x-csrf-token': csrf() }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.issues ? j.issues.join('; ') : j.error) || 'Request failed'); return j;
}
const inp = 'w-full border-b border-rule bg-transparent py-2 outline-none focus:border-ink';
export function DishEditor({ dish, brands, categories, photos }) {
  const [d, setD] = useState(dish); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => setD({ ...d, [k]: v });
  const setLine = (i, k, v) => set('lines', d.lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  async function save(status) { setBusy(true); setMsg('');
    try { const body = { name: d.name, brandId: d.brandId, categoryId: d.categoryId || null, status: status || d.status, lines: d.lines.filter(l => l.name), steps: d.steps.filter(s => s.text), plating: { notes: (d.plating?.notes || '').trim() } };
      if (d.id) { await api(`/api/admin/dishes/${d.id}`, 'PUT', body); setMsg('Saved'); if (status) setD({ ...d, status }); } else { const r = await api('/api/admin/dishes', 'POST', body); location.href = `/admin/dishes/${r.id}`; } }
    catch (e) { setMsg(e.message); } setBusy(false); }
  return (<div className="grid md:grid-cols-[1.5fr_1fr] gap-14"><div><div className="flex justify-end items-center gap-5 mb-6 -mt-2"><span className="micro">{d.status === 'published' ? 'Published' : 'Draft · hidden from chefs'}</span><button disabled={busy} onClick={() => save()} className="text-sm">{d.status === 'published' ? 'Save' : 'Save draft'}</button>{d.status !== 'published' ? <button disabled={busy} onClick={() => save('published')} className="bg-signal text-white px-5 py-2 text-sm">Publish</button> : <button disabled={busy} onClick={() => save('draft')} className="border border-rule text-mute px-4 py-2 text-sm">Unpublish</button>}</div>
    <label className="micro">Name</label><input className={inp + ' text-3xl mb-6'} value={d.name} onChange={e => set('name', e.target.value)} />
    <div className="grid grid-cols-2 gap-6 mb-8"><div><label className="micro">Brand</label><select className={inp} value={d.brandId} onChange={e => set('brandId', e.target.value)}>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
      <div><label className="micro">Category</label><select className={inp} value={d.categoryId || ''} onChange={e => set('categoryId', e.target.value)}><option value="">None</option>{categories.filter(c => c.brandId === d.brandId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div></div>
    <div className="micro mb-2">Ingredients (quantities as written, never converted here)</div>
    {d.lines.map((l, i) => <div key={i} className="grid grid-cols-[1fr_90px_80px_30px] gap-3 mb-1"><input className={inp} placeholder="Name" value={l.name} onChange={e => setLine(i, 'name', e.target.value)} /><input className={inp} placeholder="Qty" value={l.qty ?? ''} onChange={e => setLine(i, 'qty', e.target.value)} /><input className={inp} placeholder="Unit" value={l.unit ?? ''} onChange={e => setLine(i, 'unit', e.target.value)} /><button className="text-mute" onClick={() => set('lines', d.lines.filter((_, j) => j !== i))}>×</button></div>)}
    <button className="micro mt-2 mb-8 underline" onClick={() => set('lines', [...d.lines, { name: '', qty: '', unit: '' }])}>+ Add ingredient</button>
    <div className="micro mb-2">Method</div>
    {d.steps.map((s, i) => <div key={i} className="flex gap-3 mb-1"><span className="micro pt-3">{String(i + 1).padStart(2, '0')}</span><textarea className={inp + ' flex-1'} rows={2} value={s.text} onChange={e => set('steps', d.steps.map((x, j) => (j === i ? { text: e.target.value } : x)))} /><button className="text-mute" onClick={() => set('steps', d.steps.filter((_, j) => j !== i))}>×</button></div>)}
    <button className="micro mt-2 underline" onClick={() => set('steps', [...d.steps, { text: '' }])}>+ Add step</button>
    <div className="micro mt-8 mb-2">Plating notes (chef-authored, not from the source recipe)</div>
    <textarea className={inp + ' w-full'} rows={3} value={d.plating?.notes || ''} onChange={e => set('plating', { notes: e.target.value })} />
    <div className="flex items-center gap-4 mt-10 border-t border-rule pt-6"><button disabled={busy} onClick={() => save()} className="border border-ink px-5 py-2">Save {d.status}</button>
      {d.status !== 'published' ? <button disabled={busy} onClick={() => save('published')} className="bg-signal text-white px-5 py-2">Publish</button> : <button disabled={busy} onClick={() => save('draft')} className="border border-rule px-5 py-2 text-mute">Unpublish</button>}
      {d.id && <button className="text-mute ml-auto" onClick={async () => { if (confirm('Delete this dish?')) { await api(`/api/admin/dishes/${d.id}`, 'DELETE'); location.href = '/admin/dishes'; } }}>Delete</button>}
      <span role="status" className="text-sm text-mute">{msg}</span></div></div><aside><div className="micro border-b border-ink pb-1 text-ink">Publishing checklist</div><ul className="text-sm">{[['Name the dish', !!(d.name && d.name.trim() && !/^untitled/i.test(d.name))], ['Add at least one ingredient', d.lines.some(l => l.name)], ['Method and plating optional', true]].map(([t, ok]) => <li key={t} className="py-3 border-b border-rule flex gap-2"><i className={`mt-1.5 w-1.5 h-1.5 rounded-full ${ok ? 'bg-signal' : 'bg-rule'}`} />{t}</li>)}</ul><p className="micro mt-3">Publish unlocks when the required lines are filled. {d.status === 'published' ? 'Published · visible to chefs' : 'Draft · hidden from chefs'}</p>{d.id && <Photos dishId={d.id} photos={photos || []} />}</aside></div>);
}
export function IngredientEditor({ ing }) {
  const [d, setD] = useState({ purchaseUnit: ing.purchaseUnit ?? '', packSize: ing.packSize ?? '', rate: ing.rate ?? '', yieldPct: ing.yieldPct ?? '', basis: ing.basis }); const [msg, setMsg] = useState('');
  const f = (k, l, ph) => <div><label className="micro">{l}</label><input className={inp} placeholder={ph} value={d[k]} onChange={e => setD({ ...d, [k]: e.target.value })} /></div>;
  return (<div className="max-w-xl"><div className="grid grid-cols-2 gap-6">{f('purchaseUnit', 'Purchase unit', 'KG, LTR, PCS')}{f('packSize', 'Pack size', 'blank if unknown')}{f('rate', 'Rate', 'blank if unknown')}{f('yieldPct', 'Yield (0 to 1)', 'e.g. 0.85')}</div>
    <div className="mt-6"><label className="micro">Costing basis</label><select className={inp} value={d.basis} onChange={e => setD({ ...d, basis: e.target.value })}><option value="unconfirmed">Unconfirmed (costing off)</option><option value="per_pack">Rate is per pack</option><option value="per_unit">Rate is per unit</option></select></div>
    <p className="text-sm text-mute mt-3">Costing stays off until you confirm the basis here. Blank values stay blank, never zero.</p>
    <div className="flex gap-4 mt-6 items-center"><button className="bg-signal text-white px-5 py-2" onClick={async () => { try { await api(`/api/admin/ingredients/${ing.id}`, 'PUT', d); setMsg('Saved'); } catch (e) { setMsg(e.message); } }}>Save</button><span role="status" className="text-sm text-mute">{msg}</span></div></div>);
}
export function ChefForm({ brands }) {
  const [d, setD] = useState({ email: '', name: '', brandIds: [], canSeeCosts: false }); const [res, setRes] = useState(null); const [err, setErr] = useState('');
  return (<div className="max-w-xl"><div className="micro mb-2">Name</div>
    <input className={inp + ' mb-4'} placeholder="Name (optional)" value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /><div className="micro mb-2">Email</div><input className={inp + ' mb-4'} placeholder="name@restaurant.in" value={d.email} onChange={e => setD({ ...d, email: e.target.value })} />
    <div className="micro mb-2 mt-2">Brand scope</div><div className="flex flex-wrap gap-4 mb-4">{brands.map(b => <label key={b.id} className="text-sm"><input type="checkbox" className="mr-1" checked={d.brandIds.includes(b.id)} onChange={e => setD({ ...d, brandIds: e.target.checked ? [...d.brandIds, b.id] : d.brandIds.filter(x => x !== b.id) })} />{b.name}</label>)}</div>
    <label className="text-sm block mb-4"><input type="checkbox" className="mr-1" checked={d.canSeeCosts} onChange={e => setD({ ...d, canSeeCosts: e.target.checked })} />Can see costs (purchase rates and costs stay hidden unless you grant access)</label>
    <p className="text-sm text-mute mb-4">Recipes and methods are read-only for chefs.</p>
    <button className="bg-signal text-white px-5 py-2" onClick={async () => { setErr(''); try { setRes(await api('/api/admin/chefs', 'POST', d)); } catch (e) { setErr(e.message); } }}>Create chef account</button>
    {err && <p className="text-signal text-sm mt-3">{err}</p>}{res && <p className="text-sm mt-3">Created. One-time temporary password: <b className="font-mono">{res.tempPassword}</b>. Share it privately, it is not shown again. <a className="underline" href="/admin/chefs">Refresh list</a></p>}</div>);
}

export function SubEditor({ sub, brands }) {
  const [d, setD] = useState(sub); const [msg, setMsg] = useState('');
  const set = (k, v) => setD({ ...d, [k]: v });
  const setLine = (i, k, v) => set('lines', d.lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  async function save() { setMsg(''); try { const body = { name: d.name, brandId: d.brandId || null, yieldQty: d.yieldQty === '' ? null : d.yieldQty, yieldUnit: d.yieldUnit || null, lines: d.lines.filter(l => l.name), steps: d.steps.filter(s => s.text) };
    if (d.id) { await api(`/api/admin/subrecipes/${d.id}`, 'PUT', body); setMsg('Saved'); } else { const r = await api('/api/admin/subrecipes', 'POST', body); location.href = `/admin/subrecipes/${r.id}`; } } catch (e) { setMsg(e.message); } }
  return (<div className="grid md:grid-cols-[1.5fr_1fr] gap-14"><div><label className="micro">Name</label><input className={inp + ' text-3xl mb-6'} value={d.name} onChange={e => set('name', e.target.value)} />
    <label className="micro">Brand</label><select className={inp + ' mb-8'} value={d.brandId || ''} onChange={e => set('brandId', e.target.value)}><option value="">All brands</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
    <div className="grid grid-cols-2 gap-6 mb-8"><div><label className="micro">Yield quantity</label><input className={inp} placeholder="blank if not recorded" value={d.yieldQty ?? ''} onChange={e => set('yieldQty', e.target.value)} /></div>
      <div><label className="micro">Yield unit</label><input className={inp} placeholder="LTR, KG, PCS" value={d.yieldUnit || ''} onChange={e => set('yieldUnit', e.target.value)} /></div></div>
    <div className="micro mb-2">Ingredients (a line named like another sub-recipe nests it; loops are blocked)</div>
    {d.lines.map((l, i) => <div key={i} className="grid grid-cols-[1fr_90px_80px_30px] gap-3 mb-1"><input className={inp} value={l.name} onChange={e => setLine(i, 'name', e.target.value)} /><input className={inp} value={l.qty ?? ''} onChange={e => setLine(i, 'qty', e.target.value)} /><input className={inp} value={l.unit ?? ''} onChange={e => setLine(i, 'unit', e.target.value)} /><button className="text-mute" onClick={() => set('lines', d.lines.filter((_, j) => j !== i))}>×</button></div>)}
    <button className="micro mt-2 mb-8 underline" onClick={() => set('lines', [...d.lines, { name: '', qty: '', unit: '' }])}>+ Add ingredient</button>
    <div className="micro mb-2">Method</div>
    {d.steps.map((s, i) => <div key={i} className="flex gap-3 mb-1"><span className="micro pt-3">{String(i + 1).padStart(2, '0')}</span><textarea className={inp + ' flex-1'} rows={2} value={s.text} onChange={e => set('steps', d.steps.map((x, j) => (j === i ? { text: e.target.value } : x)))} /><button className="text-mute" onClick={() => set('steps', d.steps.filter((_, j) => j !== i))}>×</button></div>)}
    <button className="micro mt-2 underline" onClick={() => set('steps', [...d.steps, { text: '' }])}>+ Add step</button>
    <div className="flex items-center gap-4 mt-10 border-t border-rule pt-6"><button onClick={save} className="bg-signal text-white px-5 py-2">Save</button>
      {d.id && <button className="text-mute ml-auto" onClick={async () => { if (confirm('Delete this sub-recipe?')) { await api(`/api/admin/subrecipes/${d.id}`, 'DELETE'); location.href = '/admin/subrecipes'; } }}>Delete</button>}<span role="status" className="text-sm text-mute">{msg}</span></div></div><aside><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">Cycle check</span><span>Runs on every save</span></div>{/cycle/i.test(msg) ? <div className="bg-[#fbe9e4] border-l-2 border-signal p-4 mt-4"><div className="font-semibold">Cycle detected, save blocked</div><p className="text-sm mt-1">{msg}</p><p className="micro text-signal mt-2">Resolve to save</p></div> : <p className="text-sm border-l-2 border-rule pl-3 mt-4 text-mute">Quantities roll up through sub-recipes, so loops are never allowed. {msg === 'Saved' ? 'No cycle found on the last save.' : ''}</p>}</aside></div>);
}
export function BrandEditor({ brand, categories }) {
  const [name, setName] = useState(brand.name); const [pin, setPin] = useState(''); const [hasPin, setHasPin] = useState(!!brand.hasPin); const [cats, setCats] = useState(categories.map(c => ({ id: c.id, name: c.name }))); const [msg, setMsg] = useState('');
  return (<div className="max-w-xl"><label className="micro">Brand name</label><input className={inp + ' text-3xl mb-8'} value={name} onChange={e => setName(e.target.value)} />
    {brand.id && <div className="mb-8"><label className="micro">Outlet pass (4 digits){hasPin ? ' · set' : ' · not set, chefs are locked out'}</label><input className={inp} inputMode="numeric" maxLength={4} placeholder={hasPin ? 'Type 4 digits to change it' : 'e.g. 4821'} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} />{hasPin && <button className="micro underline mt-1" onClick={async () => { try { await api(`/api/admin/brands/${brand.id}`, 'PUT', { name, clearPin: true, categories: cats.filter(c => c.name.trim()) }); setHasPin(false); setMsg('Pass removed'); } catch (e) { setMsg(e.message); } }}>Remove pass</button>}</div>}
    <div className="micro mb-2">Categories (menu order)</div>{cats.map((c, i) => <div key={i} className="flex gap-3 mb-1"><input className={inp} value={c.name} onChange={e => setCats(cats.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /><button className="text-mute" onClick={() => setCats(cats.filter((_, j) => j !== i))}>×</button></div>)}
    <button className="micro mt-2 underline" onClick={() => setCats([...cats, { name: '' }])}>+ Add category</button>
    <div className="mt-8 flex gap-4 items-center"><button className="bg-signal text-white px-5 py-2" onClick={async () => { try { if (brand.id) { if (pin && pin.length !== 4) { setMsg('Pass must be 4 digits'); return; } await api(`/api/admin/brands/${brand.id}`, 'PUT', { name, ...(pin ? { pin } : {}), categories: cats.filter(c => c.name.trim()) }); if (pin) { setHasPin(true); setPin(''); } setMsg('Saved'); } else { const r = await api('/api/admin/brands', 'POST', { name, categories: cats.map(c => c.name.trim()).filter(Boolean) }); location.href = `/admin/brands/${r.id}`; } } catch (e) { setMsg(e.message); } }}>Save</button><span role="status" className="text-sm text-mute">{msg}</span></div></div>);
}
export function ChefDetail({ chef, brands }) {
  const [c, setC] = useState(chef); const [msg, setMsg] = useState(''); const [temp, setTemp] = useState('');
  async function save(extra = {}) { setMsg(''); try { const r = await api(`/api/admin/chefs/${c.id}`, 'PUT', { brandIds: c.brandIds, canSeeCosts: c.canSeeCosts, active: c.active, ...extra }); if (r.tempPassword) setTemp(r.tempPassword); setMsg('Saved'); } catch (e) { setMsg(e.message); } }
  return (<div className="max-w-xl"><div className="micro mb-2">Brands this chef can see</div><div className="flex flex-wrap gap-4 mb-6">{brands.map(b => <label key={b.id}><input type="checkbox" className="mr-1" checked={c.brandIds.includes(b.id)} onChange={e => setC({ ...c, brandIds: e.target.checked ? [...c.brandIds, b.id] : c.brandIds.filter(x => x !== b.id) })} />{b.name}</label>)}</div>
    <label className="block mb-3"><input type="checkbox" className="mr-1" checked={c.canSeeCosts} onChange={e => setC({ ...c, canSeeCosts: e.target.checked })} />Can see costs</label>
    <label className="block mb-6"><input type="checkbox" className="mr-1" checked={c.active} onChange={e => setC({ ...c, active: e.target.checked })} />Active (untick to deactivate sign-in)</label>
    <div className="flex gap-4 items-center"><button className="bg-signal text-white px-5 py-2" onClick={() => save()}>Save</button><button className="border border-ink px-5 py-2" onClick={() => { if (confirm('Reset this chef\'s password?')) save({ resetPassword: true }); }}>Reset password</button><span role="status" className="text-sm text-mute">{msg}</span></div>
    {temp && <p className="text-sm mt-4">One-time temporary password: <b className="font-mono">{temp}</b>. Share it privately, it is not shown again.</p>}</div>);
}
export function Resolve({ id, state }) { return <button className="micro underline" onClick={async () => { await api(`/api/admin/review/${id}`, 'PUT', { state: state === 'open' ? 'resolved' : 'open' }); location.reload(); }}>{state === 'open' ? 'Mark resolved' : 'Reopen'}</button>; }
export function Photos({ dishId, photos }) {
  const [url, setUrl] = useState(''), [source, setSource] = useState(''), [kind, setKind] = useState('reference'), [msg, setMsg] = useState('');
  const act = async (photoId, state) => { await api(`/api/admin/dishes/${dishId}/photos`, 'PUT', { photoId, state }); location.reload(); };
  return (<div className="mt-10"><div className="micro mb-3 border-b border-ink pb-1 text-ink">Photo references (visible to chefs only after you confirm)</div>
    <button className="border border-ink px-3 py-1 mb-3" onClick={async () => { const r = await api(`/api/admin/dishes/${dishId}/photo-search`, 'POST', {}); if (r && r.configured === false) setMsg(r.message); else location.reload(); }}>Find reference photos on Google</button>
    {photos.map(p => <div key={p.id} className="flex gap-4 items-center border-b border-rule py-2"><img src={p.url} alt="" className="w-16 h-16 object-cover" /><div className="flex-1 text-sm"><div>{p.kind === 'ai_concept' ? 'AI-generated plating concept' : p.kind === 'kitchen' ? 'Kitchen photo' : 'Reference photo'} · {p.source}</div><div className="micro">{p.state}</div></div>
      {p.state !== 'confirmed' && <button className="micro underline" onClick={() => act(p.id, 'confirmed')}>Confirm</button>}{p.state !== 'rejected' && <button className="micro underline text-mute" onClick={() => act(p.id, 'rejected')}>Reject</button>}</div>)}
    <div className="grid grid-cols-2 gap-3 mt-4"><input className={inp} placeholder="Image URL (https)" value={url} onChange={e => setUrl(e.target.value)} /><input className={inp} placeholder="Source / credit" value={source} onChange={e => setSource(e.target.value)} />
      <select className={inp} value={kind} onChange={e => setKind(e.target.value)}><option value="reference">Reference</option><option value="kitchen">Kitchen photo</option><option value="ai_concept">AI concept</option></select>
      <button className="border border-ink" onClick={async () => { try { await api(`/api/admin/dishes/${dishId}/photos`, 'POST', { url, source, kind }); location.reload(); } catch (e) { setMsg(e.message); } }}>Add</button></div><p className="text-sm text-signal mt-2">{msg}</p></div>);
}
export function NewIngredient() {
  const [d, setD] = useState({ name: '', purchaseUnit: '', packSize: '', rate: '', yieldPct: '', basis: 'unconfirmed' }); const [msg, setMsg] = useState('');
  const set = (k, v) => setD({ ...d, [k]: v });
  const f = (k, label, ph) => <div><label className="micro">{label}</label><input className={inp} placeholder={ph} value={d[k]} onChange={e => set(k, e.target.value)} /></div>;
  async function save() { setMsg(''); try { const r = await api('/api/admin/ingredients', 'POST', { name: d.name, purchaseUnit: d.purchaseUnit || null, packSize: d.packSize, rate: d.rate, yieldPct: d.yieldPct, basis: d.basis }); location.href = `/admin/ingredients/${r.id}`; } catch (e) { setMsg(e.message); } }
  return (<div className="max-w-xl"><div className="mb-8">{f('name', 'Name', 'as it should appear in the master list')}</div>
    <div className="grid grid-cols-2 gap-6">{f('purchaseUnit', 'Purchase unit', 'KG, LTR, PCS')}{f('packSize', 'Pack size', 'blank if unknown')}{f('rate', 'Rate', 'blank if unknown')}{f('yieldPct', 'Yield (0 to 1)', 'e.g. 0.85')}</div>
    <div className="mt-8"><label className="micro">Costing basis</label><select className={inp} value={d.basis} onChange={e => set('basis', e.target.value)}><option value="unconfirmed">Unconfirmed (costing off)</option><option value="per_pack">Per pack</option><option value="per_unit">Per unit</option></select>
      <p className="text-sm text-mute mt-2">Costing stays off until you confirm the basis here. Blank values stay blank, never zero.</p></div>
    <div className="flex items-center gap-4 mt-10 border-t border-rule pt-6"><button onClick={save} className="bg-signal text-white px-5 py-2">Save</button><span role="status" className="text-sm text-signal">{msg}</span></div></div>);
}
