'use client';
export default function SignOut() {
  return <button className="btn btn-quiet" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/login'; }}>Sign out</button>;
}
