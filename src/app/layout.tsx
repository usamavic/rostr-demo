import type { ReactNode } from "react";

export const viewport = { width: "device-width", initialScale: 1 };

export const metadata = {
  title: "Rostr — Demo",
  description: "Roster rule checker. Demo. Invented data only.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#0f1115", color: "#e6e6e6", fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <div style={{ background: "#b45309", color: "#fff", padding: "6px 16px", fontWeight: 600, position: "sticky", top: 0, zIndex: 100, textAlign: "center" }}>
          Demo. Invented data only.
        </div>
        {children}
      </body>
    </html>
  );
}
