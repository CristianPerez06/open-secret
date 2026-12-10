import type { Metadata } from "next"
import { Bricolage_Grotesque } from "next/font/google"
import type { ReactNode } from "react"
import "./globals.css"

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" })

export const metadata: Metadata = {
  title: "OpenSecret",
  description: "Open to verify, secret to trace. Anonymous votes for verified employees.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.className}>
      <body>{children}</body>
    </html>
  )
}
