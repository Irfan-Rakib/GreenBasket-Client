export default function Loading() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8" role="status" aria-label="Loading GreenBasket">
      <div className="animate-pulse">
        <div className="h-9 w-64 rounded-lg bg-[#e3e9df]" />
        <div className="mt-3 h-4 max-w-md rounded bg-[#e3e9df]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-36 rounded-xl border border-[#e1e7df] bg-white p-5">
              <div className="h-4 w-24 rounded bg-[#e3e9df]" />
              <div className="mt-5 h-8 w-16 rounded bg-[#e3e9df]" />
              <div className="mt-3 h-3 w-32 rounded bg-[#e3e9df]" />
            </div>
          ))}
        </div>
        <div className="mt-8 h-64 rounded-xl border border-[#e1e7df] bg-white" />
      </div>
      <span className="sr-only">Loading page content…</span>
    </main>
  );
}
