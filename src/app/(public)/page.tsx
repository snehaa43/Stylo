import { getAuthenticatedUser } from "@/features/authentication/queries";
import { WalkInWardrobeHero } from "@/features/landing/components/walk-in-wardrobe-hero";

export default async function LandingPage() {
  const user = await getAuthenticatedUser();
  return <WalkInWardrobeHero isAuthenticated={Boolean(user)} />;
}
