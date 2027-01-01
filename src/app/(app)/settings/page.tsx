import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileForm } from "@/components/settings/profile-form";
import { requirePageUser } from "@/lib/server/session";
import { getCurrentUser } from "@/lib/server/users";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser(await requirePageUser());
  return (
    <>
      <PageHeader title="Settings" />
      <ProfileForm user={user} />
    </>
  );
}
