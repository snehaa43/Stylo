import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { SampleDataBadge } from "./sample-data-badge";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: ReactNode;
  actions?: ReactNode;
  titleClassName?: string;
  descriptionClassName?: string;
  showSampleBadge?: boolean;
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
  titleClassName,
  descriptionClassName,
  showSampleBadge = true,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          {badge}
          {showSampleBadge ? <SampleDataBadge /> : null}
        </div>
        <h1 className={cn("font-editorial text-3xl font-medium tracking-tight text-foreground sm:text-4xl", titleClassName)}>
          {title}
        </h1>
        <p className={cn("max-w-2xl text-sm text-muted-foreground sm:text-base", descriptionClassName)}>
          {description}
        </p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
