import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { Geist, Geist_Mono, Poppins } from "next/font/google"

import "./globals.css"

// Geist, as on rantai.dev, so the family reads as one.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
})

// Code and terminals only, so it is not preloaded ahead of the hero's text.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
})

// Only inside the console mocks: the real LLMOps app is set in Poppins.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
})

const title = "RantAI LLMOps: fine-tune, evaluate and serve open models"
const description =
  "Fine-tune open models on your data, check them against their base model, and serve them to your apps, from one console on your own GPU server."

export const metadata: Metadata = {
  metadataBase: new URL("https://llmops.rantai.dev"),
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "RantAI LLMOps", title, description },
  twitter: { card: "summary", title, description },
}

export const viewport: Viewport = {
  themeColor: "#fbfaff",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  )
}
