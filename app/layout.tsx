import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RESCREW | Animal Rescue Network",
  description:
    "A connected animal rescue network helping citizens, NGOs, volunteers and shelters coordinate animal welfare operations.",
  applicationName: "RESCREW"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
