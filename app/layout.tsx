import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brute Force Simulator - Cybersecurity Education",
  description: "An educational tool demonstrating password strength, brute force attacks, and hash cracking for cybersecurity awareness.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen matrix-bg grid-bg">
        {children}
      </body>
    </html>
  );
}
