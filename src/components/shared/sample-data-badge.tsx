import { Badge } from "@/components/ui/badge";
import { isMockModeEnabled } from "@/lib/config/flags";

interface SampleDataBadgeProps {
  forceShow?: boolean;
  label?: string;
}

/**
 * Visibly labels mock/sample data whenever NEXT_PUBLIC_USE_MOCKS is active,
 * ensuring sample data is never presented as real user records (PRD honesty).
 */
export function SampleDataBadge({
  forceShow = false,
  label = "Sample data",
}: SampleDataBadgeProps) {
  if (!forceShow && !isMockModeEnabled()) {
    return null;
  }

  return (
    <Badge
      variant="blush"
      title="Displayed from local sample data while mock mode is enabled"
    >
      {label}
    </Badge>
  );
}
