import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-section-main flex items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-sm font-bold uppercase tracking-widest text-subtext">404</p>
        <h1 className="text-2xl font-extrabold text-heading">This page doesn&apos;t exist</h1>
        <p className="text-subtext text-sm">HireMe has an Employee portal and an Employer portal.</p>
        <div className="flex justify-center gap-3">
          <Link href="/" className="btn-brand !rounded-xl">Go home</Link>
          <Link href="/auth" className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/10 text-sm font-semibold text-heading">
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
