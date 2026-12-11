export const Page = ({ eyebrow, title, children, action, sub }) => (
  <main className="sheet">
    <header className="page-head">
      <div>
        <div className="micro">{eyebrow}</div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {action && <div>{action}</div>}
    </header>
    <div className="page-body">{children}</div>
  </main>);
export const Stat = ({ label, value, sub }) => (
  <div className="stat"><div className="stat-value">{value}</div><div className="micro">{label}</div>{sub && <div className="stat-sub">{sub}</div>}</div>);
export const Dot = ({ on }) => <i className={`inline-block w-2 h-2 rounded-full mr-2 align-middle ${on ? 'bg-signal' : 'bg-[#C3CCD9]'}`} aria-hidden="true" />;
export const Head = ({ left, right }) => <div className="sec-head"><span>{left}</span><span>{right}</span></div>;
export const Empty = ({ eyebrow, title, text, children }) => (
  <div className="text-center py-16">
    <div className="micro">{eyebrow}</div>
    <h2 className="page-title mt-2">{title}</h2>
    <p className="text-mute mt-3 max-w-md mx-auto">{text}</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3 items-center">{children}</div>
  </div>);
export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
