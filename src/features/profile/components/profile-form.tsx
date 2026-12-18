"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  GENDER_OPTIONS,
  REFERRAL_SOURCE_OPTIONS,
  profileFormSchema,
  type ProfileFormInput,
} from "@/lib/validations/profile";
import { updateProfileAction } from "@/features/profile/actions";

interface ProfileFormProps {
  email: string;
  initialName: string;
  initialAge: string;
  initialCity: string;
  initialGender: string;
  initialReferralSource: string;
  initialAvatarUrl: string;
  initialBudget: string;
}

const SELECT_CLASS =
  "flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive";

function initialsFromText(text: string): string {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function ProfileForm({
  email,
  initialName,
  initialAge,
  initialCity,
  initialGender,
  initialReferralSource,
  initialAvatarUrl,
  initialBudget,
}: ProfileFormProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: initialName,
      age: initialAge,
      city: initialCity,
      gender: initialGender,
      referralSource: initialReferralSource,
      avatarUrl: initialAvatarUrl,
      budget: initialBudget,
    },
  });

  const watchedName = watch("name");
  const watchedAvatar = watch("avatarUrl");
  const watchedCity = watch("city");

  function onSubmit(values: ProfileFormInput) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateProfileAction(values);
      setFeedback({
        type: result.status,
        message: result.message,
      });
      if (result.status === "success") {
        reset(values);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {feedback ? (
        <Alert
          variant={feedback.type === "error" ? "destructive" : "success"}
        >
          {feedback.message}
        </Alert>
      ) : null}

      <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/40 p-4">
        <Avatar className="h-14 w-14">
          {watchedAvatar ? (
            <AvatarImage src={watchedAvatar} alt={watchedName || "Profile"} />
          ) : null}
          <AvatarFallback className="text-base">
            {initialsFromText(watchedName || email)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {watchedName?.trim() || "Your name"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {watchedCity?.trim() ? `${email} · ${watchedCity.trim()}` : email}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Aanya Sharma"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "profile-name-error" : undefined}
            {...register("name")}
          />
          {errors.name ? (
            <p
              id="profile-name-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-age">
              Age{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="profile-age"
              type="number"
              inputMode="numeric"
              min="13"
              max="120"
              step="1"
              placeholder="e.g. 22"
              aria-invalid={Boolean(errors.age)}
              aria-describedby={errors.age ? "profile-age-error" : undefined}
              {...register("age")}
            />
            {errors.age ? (
              <p
                id="profile-age-error"
                className="text-xs text-destructive"
                role="alert"
              >
                {errors.age.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-gender">
              Gender{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <select
              id="profile-gender"
              className={SELECT_CLASS}
              aria-invalid={Boolean(errors.gender)}
              aria-describedby={
                errors.gender ? "profile-gender-error" : undefined
              }
              {...register("gender")}
            >
              <option value="">Select gender</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.gender ? (
              <p
                id="profile-gender-error"
                className="text-xs text-destructive"
                role="alert"
              >
                {errors.gender.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-city">
            City{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="profile-city"
            type="text"
            autoComplete="address-level2"
            placeholder="e.g. Bengaluru, Mumbai, Delhi"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={
              errors.city ? "profile-city-error" : "profile-city-hint"
            }
            {...register("city")}
          />
          {errors.city ? (
            <p
              id="profile-city-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.city.message}
            </p>
          ) : (
            <p id="profile-city-hint" className="text-xs text-muted-foreground">
              Helps personalize local weather context and seasonal outfit advice.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-referral">
            How did you come to know about Stylo?{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <select
            id="profile-referral"
            className={SELECT_CLASS}
            aria-invalid={Boolean(errors.referralSource)}
            aria-describedby={
              errors.referralSource ? "profile-referral-error" : undefined
            }
            {...register("referralSource")}
          >
            <option value="">Select an option</option>
            {REFERRAL_SOURCE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.referralSource ? (
            <p
              id="profile-referral-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.referralSource.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-avatar-url">
            Avatar URL{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="profile-avatar-url"
            type="url"
            placeholder="https://example.com/your-photo.jpg"
            aria-invalid={Boolean(errors.avatarUrl)}
            aria-describedby={
              errors.avatarUrl ? "profile-avatar-error" : "profile-avatar-hint"
            }
            {...register("avatarUrl")}
          />
          {errors.avatarUrl ? (
            <p
              id="profile-avatar-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.avatarUrl.message}
            </p>
          ) : (
            <p id="profile-avatar-hint" className="text-xs text-muted-foreground">
              Leave blank to display your initials placeholder.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="profile-budget">
            Monthly clothing budget{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="profile-budget"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="e.g. 5000"
            aria-invalid={Boolean(errors.budget)}
            aria-describedby={
              errors.budget ? "profile-budget-error" : "profile-budget-hint"
            }
            {...register("budget")}
          />
          {errors.budget ? (
            <p
              id="profile-budget-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.budget.message}
            </p>
          ) : (
            <p id="profile-budget-hint" className="text-xs text-muted-foreground">
              Used for Smart Buy budget comparisons. Leave blank if you prefer
              not to set one.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="submit" disabled={isPending || !isDirty}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving…</span>
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
