import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { MotionProvider } from "@/components/providers/motion-provider";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "eTax — Individual Self-Service Portal",
  description: "Individual Self-Service Tax Returns Filing Workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={ibmPlexSans.variable}>
      <body className="min-h-screen bg-surface font-sans text-neutral-900 antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
