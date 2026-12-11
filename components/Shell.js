export const Foot = ({ note }) => <footer className="foot"><span>{note || 'MiseBook · kitchen book'}</span><span>Every dish, one source</span></footer>;
export const Crumbs = ({ items }) => (
  <div className="crumbs">
    {items.map((c, i) => (
      <span key={i} className="flex items-center gap-2">
        {c.href ? <a href={c.href}>{c.label}</a> : <span>{c.label}</span>}
        {i < items.length - 1 ? <em aria-hidden="true">/</em> : null}
      </span>))}
  </div>);
