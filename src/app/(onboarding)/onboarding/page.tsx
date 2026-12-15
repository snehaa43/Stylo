import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OnboardingWelcomePage() {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div>
          <Badge variant="blush">Style DNA Setup</Badge>
        </div>
        <CardTitle className="font-editorial text-3xl font-medium">
          Welcome to Stylo
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          In a few quick steps, we&apos;ll capture your initial Style DNA — your
          preferred styles, Indian and western wardrobe context, colors, fits,
          comfort priorities, and optional budget.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <Sparkles className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <h2 className="mt-2 font-sans text-sm font-semibold">
              Built for real life
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Covers college, office, festivals, weddings, western, ethnic, and
              Indo-western dressing.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <SlidersHorizontal className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <h2 className="mt-2 font-sans text-sm font-semibold">
              Always editable
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Every field is optional where noted, and you can edit or reset
              your Style DNA anytime.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <ShieldCheck className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <h2 className="mt-2 font-sans text-sm font-semibold">
              Private by default
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Your preferences and wardrobe belong strictly to your account.
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button asChild variant="ghost">
          <Link href="/dashboard">Skip for now</Link>
        </Button>
        <Button asChild>
          <Link href="/onboarding/profile">
            Start setup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
