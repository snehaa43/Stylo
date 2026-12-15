"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart, Loader2, Save, Trash2 } from "lucide-react";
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
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUS_LABELS,
  WARDROBE_STATUSES,
  type WardrobeCategory,
  type WardrobeStatus,
} from "@/types/domain";

export default function WardrobeItemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const service = getWardrobeService();

  const { data: item, loading, error, refetch, setData } = useServiceQuery(
    () => service.getItem(params.id),
    [params.id]
  );

  const [name, setName] = useState<string | null>(null);
  const [category, setCategory] = useState<WardrobeCategory | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [status, setStatus] = useState<WardrobeStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (loading) return <LoadingCardGrid count={1} />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!item) {
    return (
      <EmptyState
        title="Wardrobe item not found"
        description="This item may have been deleted or does not belong to your account."
        action={
          <Button asChild size="sm">
            <Link href="/wardrobe">Back to Wardrobe</Link>
          </Button>
        }
      />
    );
  }

  const activeName = name ?? item.name;
  const activeCategory = category ?? item.category;
  const activeColor = color ?? item.color;
  const activeStatus = status ?? item.status;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setBusy(true);
    setMessage(null);
    try {
      const updated = await service.updateItem(item.id, {
        name: activeName,
        category: activeCategory,
        color: activeColor,
        status: activeStatus,
      });
      setData(updated);
      setMessage("Wardrobe item updated.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleFavorite() {
    if (!item) return;
    const updated = await service.updateItem(item.id, {
      isFavorite: !item.isFavorite,
    });
    setData(updated);
  }

  async function handleDelete() {
    if (!item) return;
    setBusy(true);
    await service.deleteItem(item.id);
    router.push("/wardrobe");
  }

  return (
    <FadeIn className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/wardrobe">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Wardrobe
          </Link>
        </Button>

        <Button
          type="button"
          variant={item.isFavorite ? "default" : "outline"}
          size="sm"
          onClick={() => void handleToggleFavorite()}
        >
          <Heart
            className={`h-4 w-4 ${item.isFavorite ? "fill-current" : ""}`}
            aria-hidden="true"
          />
          {item.isFavorite ? "Favorited" : "Favorite"}
        </Button>
      </div>

      <PageHeader
        title={item.name}
        description="Update metadata, change laundry/archive availability, or restyle this item."
        badge={
          <Badge variant={item.status === "available" ? "sage" : "outline"}>
            {WARDROBE_STATUS_LABELS[item.status]}
          </Badge>
        }
        actions={
          <Button asChild variant="secondary" size="sm">
            <Link href={`/outfit-rescue?item=${encodeURIComponent(item.id)}`}>
              Restyle this item
            </Link>
          </Button>
        }
      />

      {message ? <Alert variant="success">{message}</Alert> : null}

      <div className="grid gap-6 md:grid-cols-12">
        <Card className="overflow-hidden md:col-span-5">
          <div className="relative aspect-[4/3] w-full bg-muted/40">
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, 380px"
              className="object-cover"
            />
          </div>
          <CardContent className="space-y-2 p-4 text-xs text-muted-foreground">
            <p>
              <strong className="text-foreground">Added:</strong>{" "}
              {new Date(item.createdAt).toLocaleDateString()}
            </p>
            {item.price !== null ? (
              <p>
                <strong className="text-foreground">Recorded price:</strong>{" "}
                {item.currency} {item.price.toLocaleString()}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-1 pt-1">
              {item.occasions.map((o) => (
                <Badge key={o} variant="outline" className="capitalize">
                  {o.replaceAll("_", " ")}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle>Edit attributes &amp; status</CardTitle>
            <CardDescription>
              Items marked &ldquo;In Laundry&rdquo;, &ldquo;Archived&rdquo;, or
              &ldquo;Unavailable&rdquo; are automatically excluded from outfit
              recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="detail-name">Name</Label>
                <Input
                  id="detail-name"
                  value={activeName}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="detail-category">Category</Label>
                  <Select
                    id="detail-category"
                    value={activeCategory}
                    onChange={(e) =>
                      setCategory(e.target.value as WardrobeCategory)
                    }
                  >
                    {WARDROBE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {WARDROBE_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detail-color">Color</Label>
                  <Input
                    id="detail-color"
                    value={activeColor}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="detail-status">Availability status</Label>
                <Select
                  id="detail-status"
                  value={activeStatus}
                  onChange={(e) => setStatus(e.target.value as WardrobeStatus)}
                >
                  {WARDROBE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {WARDROBE_STATUS_LABELS[st]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleDelete()}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete item
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  Save changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </FadeIn>
  );
}
