"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Loader2, Plus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  calendarPlanCreateSchema,
  type CalendarPlanCreateInput,
} from "@/lib/validations/calendar";
import type { CalendarPlanStatus } from "@/types/domain";

export default function OutfitCalendarPage() {
  const analyticsService = getAnalyticsService();
  const stylistService = getStylistService();
  const [viewMode, setViewMode] = useState<"weekly" | "daily">("weekly");
  const [notice, setNotice] = useState<string | null>(null);

  const { data, loading, error, refetch, setData } = useServiceQuery(async () => {
    const [plans, savedOutfits] = await Promise.all([
      analyticsService.listCalendarPlans(),
      stylistService.listSavedOutfits(1, 50),
    ]);
    return { plans, savedOutfits: savedOutfits.items };
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(calendarPlanCreateSchema),
    defaultValues: {
      outfitId: "",
      scheduledDate: new Date().toISOString().slice(0, 10),
      eventName: "",
      status: "planned" as const,
    },
  });

  async function onSubmit(values: CalendarPlanCreateInput) {
    setNotice(null);
    const created = await analyticsService.createCalendarPlan(values);
    setData((prev) =>
      prev
        ? {
            ...prev,
            plans: [...prev.plans, created].sort((a, b) =>
              a.scheduledDate.localeCompare(b.scheduledDate)
            ),
          }
        : prev
    );
    reset({
      outfitId: values.outfitId,
      scheduledDate: values.scheduledDate,
      eventName: "",
      status: "planned",
    });
    setNotice(
      `Scheduled "${created.outfitName}" for ${created.scheduledDate}. Confirm when worn to log it in Outfit History.`
    );
  }

  async function handleStatusChange(id: string, status: CalendarPlanStatus) {
    const updated = await analyticsService.updateCalendarPlan({ id, status });
    setData((prev) =>
      prev
        ? {
            ...prev,
            plans: prev.plans.map((p) => (p.id === id ? updated : p)),
          }
        : prev
    );
    setNotice(
      status === "worn"
        ? `Confirmed "${updated.outfitName}" as worn and added it to Outfit History.`
        : `Updated plan status to "${status}".`
    );
  }

  async function handleDelete(id: string) {
    await analyticsService.deleteCalendarPlan(id);
    setData((prev) =>
      prev ? { ...prev, plans: prev.plans.filter((p) => p.id !== id) } : prev
    );
  }

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load Outfit Calendar."}
        onRetry={refetch}
      />
    );
  }

  const visiblePlans =
    viewMode === "daily" ? data.plans.slice(0, 3) : data.plans;

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Outfit Calendar"
        description="Plan outfits for upcoming days and events. Stylo never assumes a planned outfit was worn — confirm worn, skipped, or changed when the day arrives."
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={viewMode === "daily" ? "default" : "outline"}
              onClick={() => setViewMode("daily")}
            >
              Daily
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "weekly" ? "default" : "outline"}
              onClick={() => setViewMode("weekly")}
            >
              Weekly
            </Button>
          </div>
        }
      />

      {notice ? <Alert variant="success">{notice}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            Schedule an outfit
          </CardTitle>
          <CardDescription>
            Assign a saved outfit to a future date and occasion.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.savedOutfits.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Save at least one outfit in{" "}
              <Link href="/stylist" className="underline">
                AI Stylist
              </Link>{" "}
              before scheduling it on your calendar.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="space-y-2">
                <Label htmlFor="cal-outfit">Saved outfit</Label>
                <Select
                  id="cal-outfit"
                  aria-invalid={Boolean(errors.outfitId)}
                  {...register("outfitId")}
                >
                  <option value="">Choose outfit…</option>
                  {data.savedOutfits.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </Select>
                {errors.outfitId ? (
                  <p className="text-xs text-destructive">
                    {errors.outfitId.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cal-date">Date</Label>
                <Input
                  id="cal-date"
                  type="date"
                  {...register("scheduledDate")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cal-event">Event or day label</Label>
                <Input
                  id="cal-event"
                  placeholder="e.g. Internship Interview"
                  aria-invalid={Boolean(errors.eventName)}
                  {...register("eventName")}
                />
                {errors.eventName ? (
                  <p className="text-xs text-destructive">
                    {errors.eventName.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  )}
                  Add to Calendar
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {visiblePlans.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No outfits scheduled yet"
          description="Plan upcoming looks above so mornings are effortless."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visiblePlans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {plan.scheduledDate}
                  </p>
                  <CardTitle className="mt-0.5 text-lg">
                    {plan.eventName}
                  </CardTitle>
                  <CardDescription>{plan.outfitName}</CardDescription>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant={
                      plan.status === "worn"
                        ? "sage"
                        : plan.status === "planned"
                          ? "blush"
                          : "outline"
                    }
                    className="capitalize"
                  >
                    {plan.status}
                  </Badge>
                  <button
                    type="button"
                    aria-label={`Delete plan for ${plan.eventName}`}
                    onClick={() => void handleDelete(plan.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {(["planned", "worn", "skipped", "changed"] as const).map(
                  (st) => (
                    <Button
                      key={st}
                      type="button"
                      size="sm"
                      variant={plan.status === st ? "default" : "outline"}
                      className="capitalize"
                      onClick={() => void handleStatusChange(plan.id, st)}
                    >
                      Mark {st}
                    </Button>
                  )
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </FadeIn>
  );
}
