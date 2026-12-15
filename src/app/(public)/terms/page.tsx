import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Draft Terms of Service for Stylo.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <header className="space-y-3">
        <Badge variant="outline">Draft · Pending Legal Review</Badge>
        <h1 className="font-editorial text-4xl font-medium text-foreground">
          Terms of Service
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </header>

      <Alert>
        <strong>Draft notice:</strong> These terms are a Phase 1 development
        draft and require formal legal review before public production launch.
      </Alert>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          1. Use of Stylo
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Stylo is a personal fashion companion web application currently in
          early staged development. By creating an account, you agree to provide
          accurate account information and keep your login credentials secure.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          2. Account responsibilities
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You are responsible for maintaining the confidentiality of your
          account and password and for activities performed under your account.
          Do not attempt to access another user&apos;s data or bypass security
          controls.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          3. Evolving features
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Features listed on the Stylo roadmap — including Style DNA, Digital
          Wardrobe, AI outfit recommendations, and Smart Buy — are planned for
          subsequent releases and are not yet active during Phase 1.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl font-medium text-foreground">
          4. Service availability
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          During early development, Stylo is provided on an &ldquo;as-is&rdquo;
          basis without warranties of uninterrupted availability. These terms
          will be finalized prior to general availability.
        </p>
      </section>
    </article>
  );
}
