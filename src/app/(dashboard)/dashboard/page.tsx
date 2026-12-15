import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  CloudSun,
  LifeBuoy,
  Lightbulb,
  Shirt,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getCurrentUserProfile,
  getDisplayName,
} from "@/features/profile/queries";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Stylo personal fashion workspace.",
};

export default async function DashboardPage() {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect("/login");
  }

  const displayName = getDisplayName(session.profile, session.user);
  const hasCompletedBasicProfile = Boolean(session.profile?.name?.trim());
  const hasBudget =
    session.profile?.budget !== null && session.profile?.budget !== undefined;

  return (
    <div className="space-y-8">
      {/* Personalized greeting */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Badge variant="blush">Phase 1 · Account Foundation</Badge>
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Hello, {displayName}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Welcome to your Stylo workspace. Your account and profile foundation
            are ready; wardrobe and styling modules will unlock in upcoming
            phases.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/profile">
            Edit profile
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </section>

      {/* Primary overview row: Daily Outfit Suggestion + Weather Summary (PRD §11.2) */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                Daily outfit suggestion
              </CardTitle>
              <CardDescription>
                Personalized combinations using items you own
              </CardDescription>
            </div>
            <Badge variant="outline">Phase 4</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center">
              <p className="text-sm font-medium text-foreground">
                No outfit suggestions yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
                Daily recommendations will appear here once Style DNA (Phase 2),
                Digital Wardrobe (Phase 3), and the AI Outfit Engine (Phase 4)
                are enabled. Stylo will never fabricate outfits from items you
                do not own.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <CloudSun className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                Weather context
              </CardTitle>
              <CardDescription>Local forecast for styling</CardDescription>
            </div>
            <Badge variant="outline">Phase 5</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5">
              <p className="text-sm font-medium text-foreground">
                Weather unavailable
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Weather-aware styling is not connected yet. Per Stylo&apos;s
                design principles, missing weather data is never replaced with a
                placeholder forecast.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Quick actions + Phase 1 insight/reminder (PRD §11.2) */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick access</CardTitle>
            <CardDescription>
              Available actions today and upcoming styling tools
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link
              href="/profile"
              className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-muted"
            >
              <span className="flex items-center gap-3 font-medium text-foreground">
                <UserCheck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Review your profile &amp; budget
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>

            <div
              aria-disabled="true"
              className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
            >
              <span className="flex items-center gap-3">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                AI Stylist
              </span>
              <Badge variant="outline">Phase 4</Badge>
            </div>

            <div
              aria-disabled="true"
              className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
            >
              <span className="flex items-center gap-3">
                <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                Outfit Rescue
              </span>
              <Badge variant="outline">Phase 5</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              Getting started reminder
            </CardTitle>
            <CardDescription>
              Keep your account details ready for Style DNA onboarding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span className="text-foreground">Display name saved</span>
                <Badge variant={hasCompletedBasicProfile ? "sage" : "outline"}>
                  {hasCompletedBasicProfile ? "Done" : "Pending"}
                </Badge>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span className="text-foreground">
                  Optional clothing budget
                </span>
                <Badge variant={hasBudget ? "sage" : "outline"}>
                  {hasBudget ? "Set" : "Optional"}
                </Badge>
              </li>
            </ul>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Wardrobe usage insights and gap analysis will appear here once you
              have recorded wardrobe items and wear events in later phases.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Recently added wardrobe items + Saved outfits empty states (PRD §11.2) */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Shirt className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                Recently added wardrobe items
              </CardTitle>
              <CardDescription>Your digitized closet</CardDescription>
            </div>
            <Badge variant="outline">Phase 3</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center">
              <p className="text-sm font-medium text-foreground">
                Digital Wardrobe coming soon
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Clothing uploads, Gemini attribute detection, and wardrobe
                organization arrive in Phase 3.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                Saved outfits
              </CardTitle>
              <CardDescription>Your favorite combinations</CardDescription>
            </div>
            <Badge variant="outline">Phase 4</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center">
              <p className="text-sm font-medium text-foreground">
                No saved outfits yet
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Save and refine outfit combinations once the AI Stylist module
                launches in Phase 4.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
