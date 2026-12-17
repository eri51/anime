import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "@fontsource-variable/oswald";
import "@fontsource-variable/onest";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.scss";

export const metadata: Metadata = {
  title: {
    default: "Кадротека — личный альбом аниме и манги",
    template: "%s — Кадротека",
  },
  description:
    "Личный альбом аниме и манги: у каждого тайтла свой экспонат — палитра, персонажи, эффекты и анимации.",
};

export const viewport: Viewport = {
  themeColor: "#09090a",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
