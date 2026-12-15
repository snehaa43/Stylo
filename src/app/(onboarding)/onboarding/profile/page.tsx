"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileAction } from "@/features/profile/actions";

export default function OnboardingProfilePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      router.push("/onboarding/style");
      return;
    }

    startTransition(async () => {
      const result = await updateProfileAction({
        name: name.trim(),
        avatarUrl: "",
        budget: "",
      });
      if (result.status === "error") {
        setError(result.message);
        return;
      }
      router.push("/onboarding/style");
    });
  }

  return (
    <Card>
      <form onSubmit={handleContinue}>
        <CardHeader>
          <CardTitle className="font-editorial text-2xl font-medium">
            Personal details (optional)
          </CardTitle>
          <CardDescription>
            Tell us what to call you. You can skip this step and update your
            profile later.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error ? <Alert variant="destructive">{error}</Alert> : null}

          <div className="space-y-2">
            <Label htmlFor="onboarding-name">Display name</Label>
            <Input
              id="onboarding-name"
              placeholder="e.g. Aanya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <Button asChild variant="outline" type="button">
            <Link href="/onboarding">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" type="button">
              <Link href="/onboarding/style">Skip</Link>
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
