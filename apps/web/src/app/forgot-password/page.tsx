import type { Metadata } from "next";

import { PasswordRecoveryView } from "@/components/auth/PasswordRecoveryView";

export const metadata: Metadata = {
  title: "Восстановление доступа",
  description: "Запросить ссылку для сброса пароля аккаунта EDELWEISS.",
};

export default function ForgotPasswordPage() {
  return <PasswordRecoveryView mode="forgot" />;
}
