import type { ReactNode } from "react";
import "./globals.css";

export const viewport = { width: "device-width", initialScale: 1 };

export const metadata = {
  title: "Rostr — Demo",
  description: "Roster rule checker. Demo. Invented data only.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
