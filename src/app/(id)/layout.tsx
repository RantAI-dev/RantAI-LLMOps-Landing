import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"

import { fontVariables } from "../fonts"
import "../globals.css"

const title = "RantAI LLMOps: fine-tune dan jalankan model AI open source di server sendiri"
const description =
  "Fine-tune model AI open source seperti Qwen, Llama, dan Gemma dengan contoh Anda sendiri, bandingkan dengan model aslinya, lalu sajikan lewat API yang kompatibel dengan OpenAI di server Anda sendiri."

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
