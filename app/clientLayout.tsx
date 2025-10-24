"use client"

import type React from "react"
import { Inter } from "next/font/google"
import { usePathname } from "next/navigation"
import "./globals.css"
import { Sidebar } from "@/components/sidebar"
import { CommandPalette } from "@/components/command-palette"
import { ToastProvider } from "@/components/toast-system"
import { AuthProvider } from "@/hooks/use-auth"
import { AuthGuard } from "@/components/auth-guard"
import { PageTransition } from "@/components/page-transition"
import { DataProvider } from "@/contexts/DataContext"

const inter = Inter({ subsets: ["latin"] })

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isLoginPage = pathname === "/login"

  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          <DataProvider>
            {isLoginPage ? (
              <main className="min-h-screen">{children}</main>
            ) : (
              <AuthGuard>
                <div className="flex h-screen bg-slate-900 overflow-hidden">
                  <Sidebar />
                  <main className="flex-1 overflow-auto relative">
                    <PageTransition>{children}</PageTransition>
                  </main>
                </div>
                <CommandPalette />
              </AuthGuard>
            )}
            <ToastProvider />
          </DataProvider>
        </AuthProvider>
      </body>
    </html>
  )
}