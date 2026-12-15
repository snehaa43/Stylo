"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Shirt } from "lucide-react";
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
import { LoadingCardGrid } from "@/components/shared/states";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function OnboardingCompletePage() {
  const service = getStyleDnaService();
  const { data, loading } = useServiceQuery(() => service.getStyleDna(), []);

  if (loading) return <LoadingCardGrid count={1} />;

  return (
    <Card>
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--pastel-sage)] text-[var(--pastel-sage-foreground)]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <CardTitle className="font-editorial text-3xl font-medium">
          Your Style DNA is ready
        </CardTitle>
        <CardDescription>
          You can review, refine, or reset your Style DNA anytime.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {data?.profile.summary ? (
          <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
            {data.profile.summary}
          </div>
        ) : null}

        {data ? (
          <div className="flex flex-wrap justify-center gap-1.5">
            {data.profile.preferredStyles.map((s) => (
              <Badge key={s} variant="blush" className="capitalize">
                {s.replaceAll("_", " ")}
              </Badge>
            ))}
            {data.profile.preferredColors.slice(0, 5).map((c) => (
              <Badge key={c} variant="outline" className="capitalize">
                {c.replaceAll("_", " ")}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link href="/wardrobe/add">
            <Shirt className="h-4 w-4" aria-hidden="true" />
            Add first wardrobe item
          </Link>
        </Button>
        <Button asChild>
          <Link href="/dashboard">
            Enter Dashboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
