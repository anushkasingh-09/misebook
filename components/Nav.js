'use client';
const CHEF = [['/', 'Dishes'], ['/ingredients', 'Ingredients']];
const ADMIN = [['/admin', 'Overview'], ['/admin/dishes', 'Dishes'], ['/admin/subrecipes', 'Sub-recipes'], ['/admin/ingredients', 'Ingredients'], ['/admin/imports', 'Imports'], ['/admin/review', 'Review'], ['/admin/chefs', 'Chefs'], ['/admin/brands', 'Brands'], ['/admin/settings', 'Settings']];
export default function Nav({ user, active }) {
  const links = user.role === 'admin' ? ADMIN : CHEF;
  return (<header className="border-b border-rule"><div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between gap-6">
    <a href={user.role === 'admin' ? '/admin' : '/'} className="font-semibold text-lg">MiseBook<span className="text-signal">.</span></a>
    <nav className="flex gap-5 text-sm items-center overflow-x-auto">{links.map(([h, l]) => <a key={h} href={h} className={active === h ? 'border-b-2 border-signal pb-0.5' : 'text-mute hover:text-ink'}>{l}</a>)}
      {user.role === 'admin' && <a href="/" className="text-mute">Chef view</a>}
      <a href="/account" className="micro whitespace-nowrap">{user.name || user.email}</a>
      <button className="text-mute" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/login'; }}>Sign out</button></nav></div></header>);
}
