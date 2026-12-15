import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm leading-relaxed",
  {
    variants: {
      variant: {
        default: "border-border bg-muted/60 text-foreground",
        destructive:
          "border-destructive/30 bg-[var(--destructive-surface)] text-destructive",
        success:
          "border-[var(--success)]/25 bg-[var(--success-surface)] text-[var(--success)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

export { Alert };
