import Image from "next/image";
import Link from "next/link";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";

export const dynamic = "force-dynamic";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#070606] text-white">
      <Image
        src="/images/landing/wardrobe-doorway.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/80"
      />

      <header className="relative z-10 border-b border-white/12 bg-black/35 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-10">
          <Link
            href="/"
            aria-label="Stylo"
            className="inline-flex items-center text-white transition-opacity hover:opacity-85"
          >
            <StyloWordmark sizeClassName="h-6 sm:h-7" />
          </Link>
          <Link
            href="/"
            className="text-xs font-medium uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-black/30 py-5 text-center text-xs text-white/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-4 px-6">
          <span>© {new Date().getFullYear()} Stylo</span>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className="transition-colors hover:text-white">
            Privacy
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/terms" className="transition-colors hover:text-white">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
