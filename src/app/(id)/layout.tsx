import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"

import { fontVariables } from "../fonts"
import "../globals.css"

const title = "RantAI LLMOps: latih model AI Anda sendiri, di server sendiri"
const description =
  "Ajari model AI open source dengan contoh dari tim Anda agar menjawab seperti tim Anda. Latih, periksa, dan jalankan di server GPU Anda sendiri."

export const metadata: Metadata = {
  metadataBase: new URL("https://llmops.rantai.dev"),
  title: { absolute: title },
  description,
  alternates: { canonical: "/id", languages: { en: "/", id: "/id", "x-default": "/" } },
  openGraph: { type: "website", url: "/id", siteName: "RantAI LLMOps", locale: "id_ID", title, description },
  twitter: { card: "summary", title, description },
}

export const viewport: Viewport = {
  themeColor: "#fbfaff",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables}>
      <body>{children}</body>
    </html>
  )
}
