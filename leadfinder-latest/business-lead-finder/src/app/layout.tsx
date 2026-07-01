import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "Zenn · LeadFinder — Encuentra empresas que necesitan página web",
  description: "Descubre negocios locales sin presencia digital. Analiza sitios web, puntúa leads y encuentra oportunidades de desarrollo web.",
  keywords: ["desarrollo web", "clientes web", "prospección", "negocios locales", "lead finder", "Zenn"],
  authors: [{ name: "Zenn" }],
  openGraph: { title: "Zenn · LeadFinder — Prospecting Engine", description: "Descubre negocios locales sin presencia digital.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#050b16", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`dark ${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="font-sans">{children}</body>
    </html>
  );
}
