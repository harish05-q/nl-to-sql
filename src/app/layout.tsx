import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: "QueryMind — Natural Language to SQL",
  description:
    "Convert natural language questions into accurate SQL queries using AI. Schema-aware, safe, and beautifully presented.",
  keywords: ["SQL", "AI", "natural language", "query generator", "database"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} bg-bg-primary text-text-primary antialiased`}>
        {children}
      </body>
    </html>
  );
}
