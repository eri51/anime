import type { Metadata } from "next";

import { PasswordRecoveryView } from "@/components/auth/PasswordRecoveryView";

export const metadata: Metadata = {
  title: "Новый пароль",
  description: "Задать новый пароль аккаунта EDELWEISS.",
};

type ResetPasswordPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const rawToken = params.token;
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken;

  return <PasswordRecoveryView mode="reset" token={token} />;
}
