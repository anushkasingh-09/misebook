'use client';
export default function Err({ reset }) {
  return (<main className="sheet" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
    <div>
      <div className="micro">Error</div>
      <h1 className="page-title mt-2">Something went wrong.</h1>
      <p className="page-sub">Nothing was saved from that action. Try again, and if it keeps happening tell your admin.</p>
      <button onClick={reset} className="btn btn-accent mt-6">Try again</button>
    </div>
  </main>);
}
