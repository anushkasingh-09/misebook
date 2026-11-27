'use client';
export default function Err({ reset }) { return <main className="min-h-screen flex items-center justify-center p-8"><div><div className="micro">Error</div><h1 className="text-5xl font-semibold mt-2">Something went wrong<span className="text-signal">.</span></h1><button onClick={reset} className="underline mt-6">Try again</button></div></main>; }
