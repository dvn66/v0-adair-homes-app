import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { CartProvider } from "@/lib/cart-context"
import { CartSidebar } from "@/components/cart-sidebar"
import "./globals.css"

export const metadata: Metadata = {
  title: "Adair Homes Options",
  description: "Browse and select custom home options for your Adair Homes build",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans">
        <CartProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <CartSidebar />
        </CartProvider>
      </body>
    </html>
  )
}
