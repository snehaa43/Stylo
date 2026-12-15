"use client";

import { useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { signOutAction } from "@/features/authentication/actions";
import { cn } from "@/utils/cn";

interface LogoutButtonProps extends Omit<ButtonProps, "onClick"> {
  label?: string;
}

export function LogoutButton({
  label = "Sign out",
  variant = "ghost",
  size = "default",
  className,
  ...props
}: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await signOutAction();
    });
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("justify-start", className)}
      onClick={handleLogout}
      disabled={isPending}
      {...props}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{isPending ? "Signing out…" : label}</span>
    </Button>
  );
}
