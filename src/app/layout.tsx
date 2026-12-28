import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Anton, DM_Sans } from "next/font/google";
import { MetaPixel } from "@/components/meta-pixel";
import "./globals.css";

const displayFont = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nichopro.com.br"),
  title: "NichoPro | Sua foto. Design nível agência.",
  description: "630 prompts prontos por nicho para transformar a foto do seu produto em design nível agência.",
  openGraph: {
    title: "NichoPro | Sua foto. Design nível agência.",
    description: "630 prompts prontos por nicho, com novos comandos toda semana.",
    url: "https://nichopro.com.br",
    siteName: "NichoPro",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NichoPro | Sua foto. Design nível agência.",
    description: "630 prompts prontos por nicho, com novos comandos toda semana.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="min-h-screen antialiased">
        <MetaPixel />
        {children}
      </body>
    </html>
  );
}
