import type { Metadata } from "next";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "GIT CITY — 3D Isometric GitHub Developer Metropolis",
  description:
    "Explore GitHub developers as buildings in a live, cybernetic 3D pixel-art metropolis powered by Next.js, Three.js, and Prisma.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
