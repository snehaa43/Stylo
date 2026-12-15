import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Layers,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PRODUCT_PILLARS = [
  {
    icon: Sparkles,
    title: "Personal Style Intelligence",
    description:
      "Learn your preferences, dislikes, fit choices, and evolving style through an editable Style DNA profile.",
    status: "Upcoming · Phase 2",
  },
  {
    icon: Layers,
    title: "AI-Powered Digital Wardrobe",
    description:
      "Organize and understand the clothes you already own with image analysis and user-editable metadata.",
    status: "Upcoming · Phase 3",
  },
  {
    icon: Compass,
    title: "Context-Aware Outfit Ideas",
    description:
      "Practical combinations built from your real wardrobe for college, office, travel, festivals, and everyday weather.",
    status: "Upcoming · Phases 4–5",
  },
  {
    icon: ShoppingBag,
    title: "Smart Shopping & Optimization",
    description:
      "Spot wardrobe gaps, assess potential purchases against what you own, and support budget-aware choices.",
    status: "Upcoming · Phase 6",
  },
  {
    icon: TrendingUp,
    title: "Fashion Learning & Evolution",
    description:
      "Clear explanations of why outfits work, planned-versus-worn tracking, and transparent style trends over time.",
    status: "Upcoming · Phase 7",
  },
] as const;

const DIFFERENTIATORS = [
  {
    name: "Style DNA",
    summary:
      "An editable preference profile capturing your favorite styles, colors, fits, comfort needs, and constraints.",
  },
  {
    name: "Outfit Rescue & Reality Check",
    summary:
      "Immediate help for real-life styling dilemmas and respectful, constructive feedback on planned looks.",
  },
  {
    name: "Smart Buy",
    summary:
      "Compare a potential purchase against your actual closet and stated budget before deciding to buy.",
  },
  {
    name: "Indian & Global Fashion Context",
    summary:
      "Built with first-class support for sarees, kurtas, kurtis, lehengas, Indo-western, and everyday western wardrobes.",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-[var(--pastel-blush)]/45 via-background to-background">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <Badge variant="blush" className="px-3 py-1">
              Early Foundation · Accounts &amp; Profiles Now Open
            </Badge>
            <h1 className="font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Your wardrobe. Your lifestyle. Your personal stylist.
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Stylo is a personal fashion companion being built to help you make
              better use of the clothes you already own, understand your
              personal style, and make more intentional shopping decisions.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/signup">
                  Create your account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Link href="/features">Explore planned features</Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Phase 1 includes account registration, sign-in, and your personal
              profile foundation. Wardrobe and AI styling features are on our
              roadmap.
            </p>
          </div>
        </div>
      </section>

      {/* Core promise & pillars */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Product Pillars
          </p>
          <h2 className="font-editorial text-3xl font-medium text-foreground sm:text-4xl">
            Designed around your real closet, not generic trends
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Stylo is being built incrementally so every layer is grounded in
            trust, privacy, and clothes you actually wear.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} className="flex flex-col justify-between">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--pastel-blush)] text-[var(--pastel-blush-foreground)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <Badge variant="outline">{pillar.status}</Badge>
                  </div>
                  <CardTitle>{pillar.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Planned differentiating experiences */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-5">
              <Badge variant="sage">Coming on the Roadmap</Badge>
              <h2 className="font-editorial text-3xl font-medium text-foreground">
                More than outfit combinations
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Rather than suggesting clothes at random, Stylo&apos;s roadmap
                focuses on explaining why a look works, adapting to real-world
                occasions and budgets, and respecting both Indian and global
                wardrobes.
              </p>
              <Button asChild variant="outline">
                <Link href="/about">Read our product vision</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {DIFFERENTIATORS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-border/80 bg-background p-5"
                >
                  <h3 className="font-sans text-sm font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <Card className="bg-[var(--pastel-blush)]/40">
          <CardContent className="space-y-5 p-8 sm:p-12">
            <h2 className="font-editorial text-3xl font-medium text-foreground">
              Start with your Stylo profile today
            </h2>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Set up your account, add your basic profile details and optional
              clothing budget, and be ready as Style DNA and Digital Wardrobe
              roll out next.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">Create free account</Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
