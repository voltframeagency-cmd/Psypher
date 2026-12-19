import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#08080B] flex items-center justify-center px-6">
      <div className="max-w-lg w-full border border-black/10 bg-white rounded-2xl p-10 space-y-6 shadow-[0_4px_24px_rgba(8,8,11,0.04)]">
        <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-[#6D28D9]">
          404 // Route Not Found
        </p>
        <h1 className="font-serif text-4xl font-normal tracking-tight">
          This dossier page does not exist.
        </h1>
        <p className="text-sm text-zinc-600 leading-relaxed">
          The link may have moved or expired. You can begin a new assessment or restore access to a purchased report below.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-[#08080B] text-white text-xs font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors"
          >
            Home
          </Link>
          <Link
            href="/restore"
            className="px-5 py-2.5 rounded-full border border-black/15 text-zinc-800 text-xs font-mono uppercase tracking-widest hover:border-black/40 transition-colors"
          >
            Restore Access
          </Link>
        </div>
      </div>
    </main>
  );
}
