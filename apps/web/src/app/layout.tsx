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
    default: "EDELWEISS — личный альбом аниме и манги",
    template: "%s — EDELWEISS",
  },
  description:
    "Личный альбом аниме и манги: у каждого тайтла своя страница, а у избранных — собственный экспонат.",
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
      <body>{children}</body>
    </html>
  );
}
