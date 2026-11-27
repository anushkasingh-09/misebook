'use client';
import { useState } from 'react';
import { api } from './Forms.js';
export default function AccountForm() { const [d, setD] = useState({ current: '', next: '' }), [m, setM] = useState('');
  return (<div className="max-w-sm"><input type="password" placeholder="Current password" className="w-full border-b border-rule bg-transparent py-2 mb-4" value={d.current} onChange={e => setD({ ...d, current: e.target.value })} />
    <input type="password" placeholder="New password (10+ characters)" className="w-full border-b border-rule bg-transparent py-2 mb-4" value={d.next} onChange={e => setD({ ...d, next: e.target.value })} />
    <button className="bg-signal text-white px-5 py-2" onClick={async () => { try { await api('/api/account', 'PUT', d); setM('Password changed.'); setD({ current: '', next: '' }); } catch (e) { setM(e.message); } }}>Change password</button><p role="status" className="text-sm mt-3">{m}</p></div>); }
