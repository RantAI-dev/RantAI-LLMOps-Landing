import { Geist, Geist_Mono } from "next/font/google"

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

export const fontVariables = `${geist.variable} ${geistMono.variable}`
