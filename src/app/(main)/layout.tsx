import Link from "next/link";
import { AppNav } from "@/components/AppNav";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0f0f12] text-zinc-200">
      <header className="border-b border-zinc-800 bg-[#18181b] px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="block">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Tasktop
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Task layer for SAs &amp; sales engineers — feed tasks to AI agents
            </p>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/help"
              className="text-zinc-400 hover:text-white"
            >
              Use cases &amp; how to use
            </Link>
            <a
              href="https://cursor.com/docs/integrations/deeplinks"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white"
            >
              Cursor deeplinks
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-6">
          <AppNav />
        </div>
        {children}
      </main>
    </div>
  );
}
