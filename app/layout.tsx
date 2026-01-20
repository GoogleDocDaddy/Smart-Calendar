import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Calendar - Premium Booking Experience",
  description: "Book appointments with ease using our premium calendar system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
