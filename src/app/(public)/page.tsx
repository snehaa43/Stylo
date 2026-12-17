import { getAuthenticatedUser } from "@/features/authentication/queries";
import { StyloScrollStory } from "@/features/landing/components/stylo-scroll-story";

export default async function LandingPage() {
  const user = await getAuthenticatedUser();
  return <StyloScrollStory isAuthenticated={Boolean(user)} />;
}
