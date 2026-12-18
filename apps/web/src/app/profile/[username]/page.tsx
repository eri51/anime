import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicProfileView } from "@/components/profile/PublicProfileView";
import { getPublicProfile } from "@/lib/profile-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(username);

  if (!profile) {
    return { title: "Профиль не найден" };
  }

  return {
    title: `${profile.displayName} (@${profile.username})`,
    description:
      profile.bio ??
      `Публичный профиль ${profile.displayName} в EDELWEISS.`,
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);

  if (!profile) notFound();

  return <PublicProfileView profile={profile} />;
}
