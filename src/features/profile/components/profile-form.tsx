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
  profileFormSchema,
  type ProfileFormInput,
} from "@/lib/validations/profile";
import { updateProfileAction } from "@/features/profile/actions";

interface ProfileFormProps {
  email: string;
  initialName: string;
  initialAvatarUrl: string;
  initialBudget: string;
}

function initialsFromText(text: string): string {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function ProfileForm({
  email,
  initialName,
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
    formState: { errors, isDirty },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: initialName,
      avatarUrl: initialAvatarUrl,
      budget: initialBudget,
    },
  });

  const watchedName = watch("name");
  const watchedAvatar = watch("avatarUrl");

  function onSubmit(values: ProfileFormInput) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateProfileAction(values);
      setFeedback({
        type: result.status,
        message: result.message,
      });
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
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Display name</Label>
          <Input
            id="profile-name"
            type="text"
            autoComplete="name"
            placeholder="Aanya Sharma"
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
              Leave blank to use your initials placeholder. Direct image upload
              arrives with Supabase Storage in Phase 3.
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
              Stored as a numeric amount for future Smart Buy budget checks
              (Phase 6). Leave blank if you prefer not to set one now.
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
