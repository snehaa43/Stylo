"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  deleteAccountSchema,
  type DeleteAccountInput,
} from "@/lib/validations/account";
import { getAccountService } from "@/features/profile/services/accountService";
import { isMockModeEnabled } from "@/lib/config/flags";

export function DeleteAccountForm() {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountInput>({
    resolver: zodResolver(deleteAccountSchema),
  });

  async function onSubmit(values: DeleteAccountInput) {
    setFeedback(null);
    try {
      const res = await getAccountService().deleteAccount(values.confirmation);
      reset();
      if (isMockModeEnabled()) {
        setFeedback({ type: "success", text: res.message });
      } else {
        router.push("/login");
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not delete your account right now.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      <p className="text-sm leading-relaxed text-muted-foreground">
        Deleting your account permanently removes your profile, Style DNA,
        digital wardrobe, uploaded clothing images in Supabase Storage, saved
        outfits, calendar plans, wear history, Smart Buy reports, and chat
        sessions. This action cannot be undone.
      </p>

      <div className="space-y-2">
        <Label htmlFor="delete-confirm">
          Type <strong>DELETE</strong> to confirm
        </Label>
        <Input
          id="delete-confirm"
          placeholder="DELETE"
          aria-invalid={Boolean(errors.confirmation)}
          {...register("confirmation")}
        />
        {errors.confirmation ? (
          <p className="text-xs text-destructive" role="alert">
            {errors.confirmation.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" variant="destructive" disabled={isSubmitting}>
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        )}
        {isSubmitting
          ? "Deleting account and data…"
          : "Permanently delete account"}
      </Button>
    </form>
  );
}
