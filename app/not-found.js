export default function NotFound() {
  return (<main className="sheet" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
    <div>
      <div className="micro">404</div>
      <h1 className="page-title mt-2">Not found.</h1>
      <p className="page-sub">That page does not exist, or you do not have access to it.</p>
      <a href="/" className="btn btn-accent mt-6">Back to the book</a>
    </div>
  </main>);
}
