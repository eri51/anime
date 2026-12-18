import type { Metadata } from "next";

import { SettingsView } from "@/components/me/SettingsView";

export const metadata: Metadata = {
  title: "Настройки",
  description: "Настройки личного аккаунта EDELWEISS: никнейм и пароль.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
