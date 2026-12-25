import "./globals.css";
import Link from "next/link";
import PwaRegister from "./PwaRegister";

export const metadata = {
  title: "AEGIS — AI Agent Security",
  description: "Manage AI agents, set permissions, approve sensitive actions, and test AI security.",
  manifest: "/manifest.json",
  themeColor: "#0b0f14",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "AEGIS" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0b0f14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        <header className="topbar">
          <span className="brand">🛡️ AEGIS</span>
          <Link href="/">Account</Link>
          <Link href="/agents">My agents</Link>
          <Link href="/orgs">Organisations</Link>
          <Link href="/actions">Approvals</Link>
          <Link href="/audit">Audit</Link>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
