"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole, ShieldAlert } from "lucide-react";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Invalid admin credentials.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the admin authentication endpoint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-[#dfd5ca] bg-white p-8 shadow-[0_20px_50px_-28px_rgba(38,21,12,0.35)]">
        <div className="flex flex-col items-center text-center">
          <StyloWordmark sizeClassName="h-6" className="text-[#3b2112]" />
          <div className="mt-5 inline-flex items-center gap-1.5 border border-[#e3d9ce] bg-[#faf7f2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a5b47]">
            <LockKeyhole className="h-3 w-3" aria-hidden="true" />
            Owner Admin Access
          </div>
          <h1 className="mt-3 font-editorial text-2xl font-medium text-[#26150c]">
            Stylo Admin Panel
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6b5a4e]">
            Restricted to the single configured Stylo owner credential.
          </p>
        </div>

        {!configured ? (
          <div className="mt-6 border border-[#e2b4ab] bg-[#fff5f3] p-4 text-xs leading-relaxed text-[#8a241c]">
            <p className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              Admin credentials not configured yet
            </p>
            <p className="mt-1.5">
              Add <code className="font-mono">ADMIN_USERNAME</code>,{" "}
              <code className="font-mono">ADMIN_PASSWORD</code>, and{" "}
              <code className="font-mono">ADMIN_SESSION_SECRET</code> to{" "}
              <code className="font-mono">.env.local</code> (and Vercel
              Environment Variables for production), then restart the server.
            </p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-5 border border-[#e2b4ab] bg-[#fff5f3] px-3.5 py-2.5 text-xs text-[#8a241c]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-username" className="text-xs text-[#3b2112]">
              Admin Username
            </Label>
            <Input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              disabled={!configured || submitting}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="h-10 border-[#d6cbc0] bg-white text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password" className="text-xs text-[#3b2112]">
              Admin Password
            </Label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              disabled={!configured || submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="h-10 border-[#d6cbc0] bg-white text-sm"
            />
          </div>

          <Button
            type="submit"
            disabled={!configured || submitting}
            className="h-10 w-full bg-[#3b2112] text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#52301b]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Verifying…
              </>
            ) : (
              "Sign In to Admin"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
