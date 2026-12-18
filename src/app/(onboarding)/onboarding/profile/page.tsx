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
import {
  GENDER_OPTIONS,
  REFERRAL_SOURCE_OPTIONS,
} from "@/lib/validations/profile";
import { updateProfileAction } from "@/features/profile/actions";

const SELECT_CLASS =
  "flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function OnboardingProfilePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const hasAnyInput =
      name.trim() ||
      age.trim() ||
      city.trim() ||
      gender.trim() ||
      referralSource.trim();

    if (!hasAnyInput) {
      router.push("/onboarding/style");
      return;
    }

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters), or click Skip.");
      return;
    }

    startTransition(async () => {
      const result = await updateProfileAction({
        name: name.trim(),
        age: age.trim(),
        city: city.trim(),
        gender,
        referralSource,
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
            Tell us a little about you (optional)
          </CardTitle>
          <CardDescription>
            These details personalize greetings, weather context, and sizing
            context. You can skip and edit them anytime from your Profile page.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error ? <Alert variant="destructive">{error}</Alert> : null}

          <div className="space-y-2">
            <Label htmlFor="onboarding-name">Full name</Label>
            <Input
              id="onboarding-name"
              placeholder="e.g. Aanya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="onboarding-age">Age</Label>
              <Input
                id="onboarding-age"
                type="number"
                inputMode="numeric"
                min="13"
                max="120"
                placeholder="e.g. 22"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="onboarding-gender">Gender</Label>
              <select
                id="onboarding-gender"
                className={SELECT_CLASS}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="onboarding-city">City</Label>
            <Input
              id="onboarding-city"
              placeholder="e.g. Bengaluru, Mumbai, Delhi"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="onboarding-referral">
              How did you come to know about Stylo?
            </Label>
            <select
              id="onboarding-referral"
              className={SELECT_CLASS}
              value={referralSource}
              onChange={(e) => setReferralSource(e.target.value)}
            >
              <option value="">Select an option</option>
              {REFERRAL_SOURCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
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
