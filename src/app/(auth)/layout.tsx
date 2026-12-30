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
      {/* Same warm walk-in wardrobe backdrop as the landing page hero */}
      <Image
        src="/images/landing/wardrobe-doorway.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none object-cover object-center"
      />

      {/* Exact architectural lighting scrims from the landing page hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/75 via-black/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black/65 via-black/30 to-transparent sm:w-3/4 lg:w-3/5"
      />

      {/* Borderless top header matching the landing page */}
      <header className="relative z-20 bg-gradient-to-b from-[#070606]/75 via-[#070606]/30 to-transparent">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-14">
          <Link
            href="/"
            aria-label="Stylo"
            className="inline-flex items-center text-white transition-opacity hover:opacity-85"
          >
            <StyloWordmark sizeClassName="h-6 sm:h-7" />
          </Link>
          <Link
            href="/"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/80 transition-colors hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </header>

      <main className="relative z-20 flex flex-1 items-center justify-center px-5 py-6 sm:px-6 sm:py-10">
        <div className="w-full max-w-[330px] sm:max-w-md">{children}</div>
      </main>

      <footer className="relative z-20 py-5 text-center text-xs text-white/65">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-6">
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
