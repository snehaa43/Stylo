import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";

export default function StyloChatPage() {
  return (
    <FadeIn className="space-y-8">
      <PageHeader
        title="Stylo Chat Assistant"
        description="Conversational styling guidance grounded in your wardrobe and Style DNA."
        showSampleBadge={false}
        badge={
          <span className="inline-flex items-center border border-[#d6c9bc] bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#56331c]">
            Currently unavailable
          </span>
        }
      />

      <section
        aria-labelledby="chat-unavailable-heading"
        className="flex min-h-[360px] flex-col items-center justify-center border border-border bg-white px-6 py-14 text-center sm:px-12"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center border border-[#e5dfd7] bg-[#faf7f2] text-[#56331c]">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7a5b47]">
          Status
        </p>

        <h2
          id="chat-unavailable-heading"
          className="mt-2 font-editorial text-2xl font-medium tracking-tight text-[#3b2112] sm:text-3xl"
        >
          Currently unavailable
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Stylo AI Chat is currently unavailable. In the meantime, you can build
          personalised looks with AI Stylist or get quick fixes in Outfit
          Rescue.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/stylist"
            className="inline-flex items-center justify-center border border-[#3b2112] bg-[#3b2112] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#56331c]"
          >
            Open AI Stylist
          </Link>
          <Link
            href="/outfit-rescue"
            className="inline-flex items-center justify-center border border-[#d6c9bc] bg-white px-5 py-2.5 text-sm font-medium text-[#3b2112] transition-colors hover:bg-[#faf7f2]"
          >
            Try Outfit Rescue
          </Link>
        </div>
      </section>
    </FadeIn>
  );
}
