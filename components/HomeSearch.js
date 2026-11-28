'use client';
import { useState, useMemo } from 'react';
export default function HomeSearch({ brands, cats, dishes, resume }) {
  const [q, setQ] = useState(''), [brand, setBrand] = useState(''), [cat, setCat] = useState('');
  const t = q.toLowerCase().trim();
  const hits = useMemo(() => dishes.filter(d => (!brand || d.brandId === brand) && (!cat || d.categoryId === cat) && (!t || d.name.toLowerCase().includes(t) || d.ings.some(i => i.toLowerCase().includes(t)) || (d.category || '').toLowerCase().includes(t))), [dishes, t, brand, cat]);
  const closest = useMemo(() => { if (!t || hits.length) return []; const words = t.split(/\s+/).filter(w => w.length > 2); return dishes.filter(d => words.some(w => d.name.toLowerCase().includes(w.slice(0, 4)) || d.ings.some(i => i.toLowerCase().includes(w.slice(0, 4))))).slice(0, 3); }, [dishes, t, hits]);
  const chip = (on) => `micro px-0 mr-5 pb-1 ${on ? 'text-ink border-b border-signal' : ''}`;
  const Row = ({ d }) => <li className="border-b border-rule"><a href={`/dish/${d.id}`} className="flex items-center justify-between py-3.5 hover:bg-white"><span className="flex items-center gap-3"><i className={`inline-block w-1.5 h-1.5 rounded-full ${d.enriched ? 'bg-signal' : 'bg-rule'}`} /><span className="text-lg">{d.name}</span></span><span className="micro">{d.lineCount} ingredients · {d.category || 'uncategorised'} · {d.enriched ? 'enriched' : 'source only'}</span></a></li>;
  return (<div>
    <div className="micro mb-2">Search the book</div>
    <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search dishes, ingredients, sauces..." className="w-full border-b-2 border-ink bg-transparent text-2xl py-3 outline-none" />
    <div className="mt-4"><button className={chip(!brand)} onClick={() => { setBrand(''); setCat(''); }}>All</button>{brands.map(b => <button key={b.id} className={chip(brand === b.id)} onClick={() => { setBrand(b.id); setCat(''); }}>{b.name}</button>)}
      {cats.filter(c => !brand || c.brandId === brand).map(c => <button key={c.id} className={chip(cat === c.id)} onClick={() => setCat(cat === c.id ? '' : c.id)}>{c.name}</button>)}</div>
    {resume && !t && <a href={`/service/${resume.id}`} className="flex justify-between items-center mt-8 border border-rule p-4 hover:bg-white"><span><span className="micro block">Continue cooking</span><span className="text-xl">{resume.name}</span></span><span className="micro text-signal">Resume →</span></a>}
    {hits.length === 0 && <div className="mt-14"><h2 className="text-3xl font-semibold">No results for “{q}”</h2><p className="text-mute mt-2 max-w-md">Check the spelling, or search an ingredient or a sauce. Only dishes in your assigned brands are searched.</p>
      {closest.length > 0 && <div className="mt-8"><div className="micro mb-2">Closest matches</div><ul className="border-t border-rule max-w-lg">{closest.map(d => <Row key={d.id} d={d} />)}</ul></div>}</div>}
    {brands.map(b => { const ds = hits.filter(d => d.brandId === b.id); if (!ds.length) return null; return (<section key={b.id} className="mt-10"><div className="flex justify-between micro mb-1 border-b border-ink pb-1"><span className="text-ink">{b.name}</span><span>{ds.length} dishes</span></div><ul>{ds.map(d => <Row key={d.id} d={d} />)}</ul></section>); })}</div>);
}
