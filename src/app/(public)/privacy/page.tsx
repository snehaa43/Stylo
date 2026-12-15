import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Draft Privacy Policy for Stylo.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <header className="space-y-3">
        <Badge variant="outline">Draft · Pending Legal Review</Badge>
        <h1 className="font-editorial text-4xl font-medium text-foreground">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </header>

      <Alert>
        <strong>Draft notice:</strong> This document is a placeholder privacy
        policy prepared during Phase 1 development. It requires formal legal
        review before public production launch.
      </Alert>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          1. Information we collect in Phase 1
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          When you create a Stylo account, we collect your email address,
          authentication details (or Google account profile metadata if you sign
          in with Google), and basic profile details you choose to provide:
          display name, optional avatar URL, and optional clothing budget.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          2. How we protect and isolate your data
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your account and profile data are stored in PostgreSQL hosted on
          Supabase with Row Level Security (RLS) enabled. Access policies ensure
          that only your authenticated account can read or modify your profile
          record.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          3. Future image and AI processing
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Phase 1 does not upload clothing photos or send personal data to AI
          providers. When wardrobe uploads and AI styling features are
          introduced in future phases, this policy will be updated to detail
          image storage, signed access controls, and data minimization before
          those features are enabled.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          4. Data access and account deletion
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You can view and edit your profile information at any time from your
          Profile page. Self-service account and full data deletion workflows
          (covering future stored images and wardrobe records) are planned
          alongside the full data model prior to public launch.
        </p>
      </section>
    </article>
  );
}
