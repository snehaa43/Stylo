import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/features/profile/queries";
import { WardrobeBrowser } from "@/features/wardrobe/components/wardrobe-browser";
import { getInitialWardrobePage } from "@/features/wardrobe/queries";
import {
  isLocalDevEnvironment,
  LOCAL_DEMO_USER_ID,
} from "@/lib/auth/local-demo";
import { isMockModeEnabled } from "@/lib/config/flags";

export default async function WardrobePage() {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect("/login");
  }

  const isLocalDemo =
    isLocalDevEnvironment() && session.user.id === LOCAL_DEMO_USER_ID;
  const initialData =
    isMockModeEnabled() || isLocalDemo
      ? null
      : await getInitialWardrobePage(session.user.id, 12);

  return <WardrobeBrowser initialData={initialData} />;
}
