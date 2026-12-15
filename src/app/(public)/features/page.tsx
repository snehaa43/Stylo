import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Stylo's current Phase 1 capabilities and planned fashion companion roadmap.",
};

interface RoadmapFeature {
  title: string;
  phase: string;
  availableNow?: boolean;
  description: string;
}

const FEATURES: RoadmapFeature[] = [
  {
    title: "Account & Personal Profile Foundation",
    phase: "Phase 1 · Available now",
    availableNow: true,
    description:
      "Secure registration, email/password and Google sign-in, password recovery, protected dashboard shell, and editable profile with optional clothing budget.",
  },
  {
    title: "Style DNA Onboarding & Profile",
    phase: "Phase 2 · Planned",
    description:
      "Interactive style discovery questionnaire and inspiration preferences capturing favorite styles, colors, fits, comfort choices, and dislikes — always editable.",
  },
  {
    title: "AI-Powered Digital Wardrobe",
    phase: "Phase 3 · Planned",
    description:
      "Upload clothing photos, extract editable attributes (category, color, pattern, style, occasion), search, filter, and track availability including laundry or archive.",
  },
  {
    title: "AI Outfit Recommendations",
    phase: "Phase 4 · Planned",
    description:
      "Personalized outfit combinations drawn strictly from your own available wardrobe items, complete with original photos, clear explanations, and item swaps.",
  },
  {
    title: "Context-Aware Styling, Outfit Rescue & Reality Check",
    phase: "Phase 5 · Planned",
    description:
      "Weather-aware and occasion-aware styling, quick help for immediate dilemmas, and constructive, respectful feedback on planned outfits.",
  },
  {
    title: "Smart Buy & Wardrobe Insights",
    phase: "Phase 6 · Planned",
    description:
      "Evaluate a potential purchase against your closet and budget, spot duplicate pieces, discover wardrobe gaps, and review transparent usage insights.",
  },
  {
    title: "Outfit Calendar, History & Style Evolution",
    phase: "Phase 7 · Planned",
    description:
      "Plan outfits on a calendar, track planned versus actually worn looks, detect repetitions, and see how your preferences evolve over time.",
  },
  {
    title: "AI Stylo Chat & Expanded Indian Fashion Intelligence",
    phase: "Phase 8 · Planned",
    description:
      "Conversational styling grounded in your authorized wardrobe alongside expanded ethnic, regional, and Indo-western taxonomy.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
      <section className="max-w-3xl space-y-4">
        <Badge variant="sage">Product Capabilities &amp; Roadmap</Badge>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Built step by step, grounded in what works
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Stylo is being delivered in focused phases. Below is what is available
          today in Phase 1 and the capabilities planned across upcoming
          releases.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader className="space-y-2">
              <div>
                <Badge variant={feature.availableNow ? "sage" : "outline"}>
                  {feature.phase}
                </Badge>
              </div>
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription className="leading-relaxed">
                {feature.description}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="rounded-2xl border border-border bg-card p-8 text-center">
        <CardContent className="space-y-4 p-0">
          <h2 className="font-editorial text-2xl font-medium text-foreground">
            Get started with Phase 1
          </h2>
          <p className="mx-auto max-w-xl text-sm text-muted-foreground">
            Create your Stylo account now to access the dashboard foundation and
            save your basic profile details.
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <Button asChild>
              <Link href="/signup">Create account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </CardContent>
      </section>
    </div>
  );
}
