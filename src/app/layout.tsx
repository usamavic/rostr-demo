import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const hasOgImage = existsSync(join(process.cwd(), "public", "og-image.jpg"));

const TITLE = "Rostr — Airport Station & Ground Ops Roster Checker";
const DESCRIPTION =
  "Check airport station and ground ops rosters for rest, duty, qualification, and coverage conflicts directly in your browser — 100% local, zero uploads.";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    ...(hasOgImage ? { images: ["/og-image.jpg"] } : {}),
  },
  twitter: {
    card: hasOgImage ? "summary_large_image" : "summary",
    title: TITLE,
    description: DESCRIPTION,
    ...(hasOgImage ? { images: ["/og-image.jpg"] } : {}),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
