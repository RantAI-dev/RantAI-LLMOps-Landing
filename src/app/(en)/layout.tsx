import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"

import { fontVariables } from "../fonts"
import "../globals.css"

/*
 * Two root layouts, one per language, so `<html lang>` is right on both
 * (English at `/`, Indonesian at `/id`).
 */

const title = "RantAI LLMOps: fine-tune and run open AI models on your own server"
const description =
  "Fine-tune open AI models such as Qwen, Llama and Gemma on your own examples, compare them with the original, and serve them through an OpenAI-compatible API on your own server."

export const metadata: Metadata = {
  metadataBase: new URL("https://llmops.rantai.dev"),
  title: { absolute: title },
  description,
  alternates: { canonical: "/", languages: { en: "/", id: "/id", "x-default": "/" } },
  openGraph: { type: "website", url: "/", siteName: "RantAI LLMOps", locale: "en_US", title, description },
  twitter: { card: "summary", title, description },
}

export const viewport: Viewport = {
  themeColor: "#fbfaff",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  )
}
