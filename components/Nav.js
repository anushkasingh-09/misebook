'use client';
const CHEF = [['/', 'Dishes'], ['/ingredients', 'Ingredients']];
const ADMIN = [['/admin', 'Overview'], ['/admin/dishes', 'Dishes'], ['/admin/subrecipes', 'Sub-recipes'], ['/admin/ingredients', 'Ingredients'], ['/admin/imports', 'Imports'], ['/admin/review', 'Review'], ['/admin/chefs', 'Chefs'], ['/admin/brands', 'Brands'], ['/admin/settings', 'Settings']];
const initials = (u) => {
  const base = (u.name || u.email || '?').trim();
  const parts = base.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : base.slice(0, 2)).toUpperCase();
};
export default function Nav({ user, active }) {
  const links = user.role === 'admin' ? ADMIN : CHEF;
  return (
    <header className="nav-wrap">
      <div className="nav-bar">
        <a href={user.role === 'admin' ? '/admin' : '/'} className="nav-brand">MiseBook<span>.</span></a>
        <nav className="nav-links" aria-label="Main">
          {links.map(([h, l]) => (
            <a key={h} href={h} className={`nav-link${active === h ? ' is-active' : ''}`} aria-current={active === h ? 'page' : undefined}>{l}</a>
          ))}
        </nav>
        <div className="nav-user">
          {user.role === 'admin' && <a href="/" className="nav-link">Chef view</a>}
          <a href="/account" className="nav-avatar" title={`${user.name || user.email} · account`} aria-label="Your account">{initials(user)}</a>
          <button className="btn btn-ghost nav-signout" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/login'; }}>Sign out</button>
        </div>
      </div>
    </header>);
}
