import type { Metadata } from "next"
import { Bricolage_Grotesque } from "next/font/google"
import Link from "next/link"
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
      <body>
        {children}
        <footer className="footer">
          Powered by <a href="https://semaphore.pse.dev" target="_blank" rel="noreferrer">Semaphore</a>
          <span aria-hidden="true"> · </span>
          <Link href="/privacy">Privacy</Link>
        </footer>
      </body>
    </html>
  )
}
