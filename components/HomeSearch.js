'use client';
import { useState, useMemo } from 'react';
const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
export default function HomeSearch({ brands, cats, dishes, resume }) {
  const [q, setQ] = useState(''), [brand, setBrand] = useState(''), [cat, setCat] = useState('');
  const t = q.toLowerCase().trim();
  const hits = useMemo(() => dishes.filter(d => (!brand || d.brandId === brand) && (!cat || d.categoryId === cat) && (!t || d.name.toLowerCase().includes(t) || d.ings.some(i => i.toLowerCase().includes(t)) || (d.category || '').toLowerCase().includes(t))), [dishes, t, brand, cat]);
  const closest = useMemo(() => { if (!t || hits.length) return []; const words = t.split(/\s+/).filter(w => w.length > 2); return dishes.filter(d => words.some(w => d.name.toLowerCase().includes(w.slice(0, 4)) || d.ings.some(i => i.toLowerCase().includes(w.slice(0, 4))))).slice(0, 3); }, [dishes, t, hits]);
  const Row = ({ d }) => (
    <li>
      <a href={`/dish/${d.id}`} className="dish-row">
        <span className="dish-thumb">{d.photo ? <img src={d.photo} alt="" loading="lazy" /> : initials(d.name)}</span>
        <span className="dish-main">
          <span className="dish-name">{d.name}</span>
          <span className="dish-meta">{d.lineCount} ingredients · {d.category || 'uncategorised'}</span>
        </span>
        <span className="dish-state">{d.enriched ? 'Enriched' : 'Source only'}</span>
      </a>
    </li>);
  return (<div>
    <div className="micro mb-2">Search the book</div>
    <div className="search-well">
      <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search dishes, ingredients, sauces…" aria-label="Search dishes, ingredients and sauces" className="search-input" />
    </div>
    <div className="mt-4">
      <button className={`chip${!brand && !cat ? ' is-active' : ''}`} aria-pressed={!brand && !cat} onClick={() => { setBrand(''); setCat(''); }}>All</button>
      {brands.map(b => <button key={b.id} className={`chip${brand === b.id ? ' is-active' : ''}`} aria-pressed={brand === b.id} onClick={() => { setBrand(b.id); setCat(''); }}>{b.name}</button>)}
      {cats.filter(c => !brand || c.brandId === brand).map(c => <button key={c.id} className={`chip${cat === c.id ? ' is-active' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? '' : c.id)}>{c.name}</button>)}
    </div>
    {resume && !t && <a href={`/service/${resume.id}`} className="rowlink panel mt-6" style={{ display: 'flex' }}>
      <span><span className="micro block">Continue cooking</span><span className="text-xl font-semibold">{resume.name}</span></span>
      <span className="btn btn-accent btn-sm">Resume</span></a>}
    {hits.length === 0 && <div className="mt-10 panel">
      <h2 className="text-2xl font-semibold">No results for “{q}”</h2>
      <p className="text-mute mt-2 max-w-md">Check the spelling, or search an ingredient or a sauce. Only dishes in your assigned brands are searched.</p>
      {closest.length > 0 && <div className="mt-6"><div className="micro mb-2">Closest matches</div><ul className="list-clean">{closest.map(d => <Row key={d.id} d={d} />)}</ul></div>}
    </div>}
    {brands.map(b => { const ds = hits.filter(d => d.brandId === b.id); if (!ds.length) return null;
      return (<section key={b.id} className="mt-8">
        <div className="sec-head"><span>{b.name}</span><span>{ds.length} dishes</span></div>
        <ul className="list-clean">{ds.map(d => <Row key={d.id} d={d} />)}</ul>
      </section>); })}
  </div>);
}
