import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "CivicResolve AI — Enterprise Citizen Grievance Platform",
  description:
    "AI-assisted citizen grievance reporting, explainable prioritisation, and transparent civic resolution tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-[#111827] selection:bg-[#14325C]/10 selection:text-[#14325C]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
