import { redirect } from 'next/navigation';
import { currentUser, isAdmin } from './auth.js';
export async function needUser() { const u = await currentUser(); if (!u) redirect('/login'); return u; }
export async function needAdmin() { const u = await needUser(); if (!isAdmin(u)) redirect('/'); return u; }
