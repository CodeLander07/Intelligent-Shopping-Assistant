import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seekora",
  description: "Discover products effortlessly with Seekora's intelligent shopping search.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
