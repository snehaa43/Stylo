import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Stylo's vision, target users, and approach to personal fashion.",
};

const AUDIENCES = [
  {
    title: "College students",
    detail:
      "Affordable everyday outfits, college events, presentations, traditional days, and casual styling.",
  },
  {
    title: "Young professionals",
    detail:
      "Office, internship, meeting, and smart-casual combinations that reuse existing pieces well.",
  },
  {
    title: "Budget-conscious shoppers",
    detail:
      "Better wardrobe utilization and more considered purchases rather than buying something new for every occasion.",
  },
  {
    title: "Indian & global wardrobes",
    detail:
      "Designed from day one for western, ethnic (sarees, kurtas, kurtis, lehengas), and Indo-western styling.",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
      <section className="max-w-3xl space-y-4">
        <Badge variant="blush">About Stylo</Badge>
        <h1 className="font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Understanding both the person and their wardrobe
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Stylo is a personal fashion companion designed to help people decide
          what to wear, make better use of clothes they already own, understand
          their fashion preferences, and make more intentional shopping
          decisions.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Our vision</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            Build an AI-powered fashion platform that understands both the
            person and their wardrobe, then turns that understanding into
            practical recommendations for everyday situations — without pushing
            unnecessary purchases or generic one-size-fits-all advice.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Our core promise</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            Stylo does not simply generate outfit combinations. It is designed
            to learn how you like to dress, respect your comfort and budget,
            keep you in control of your data, and explain why a styling choice
            works.
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-editorial text-3xl font-medium text-foreground">
            Who Stylo is built for
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Starting with India and supporting global fashion contexts across
            responsive web.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {AUDIENCES.map((audience) => (
            <div
              key={audience.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="font-sans text-base font-semibold text-foreground">
                {audience.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {audience.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-muted/50 p-8 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="space-y-2">
          <h2 className="font-editorial text-2xl font-medium text-foreground">
            Ready to join from Phase 1?
          </h2>
          <p className="text-sm text-muted-foreground">
            Create your account and save your profile foundation today.
          </p>
        </div>
        <div className="mt-4 flex gap-3 sm:mt-0">
          <Button asChild>
            <Link href="/signup">Create account</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/features">View roadmap</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
