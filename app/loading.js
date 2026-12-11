export default function Loading() {
  return (<main className="sheet animate-pulse">
    <div className="micro">Loading</div>
    <div className="h-10 w-2/3 rounded-2xl bg-[#DDE4ED] mt-3 mb-8" />
    {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-14 rounded-2xl bg-[#E4EAF2] mb-2" />)}
  </main>);
}
