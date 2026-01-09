"use client"

import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import Navigation from "@/components/navigation"
import AuthPage from "@/components/auth-page"
import DashboardPage from "@/components/dashboard-page"
import AddAssetPage from "@/components/add-asset-page"
import AnalyticsPage from "@/components/analytics-page"
import TransactionsPage from "@/components/transactions-page"
import WatchlistPage from "@/components/watchlist-page"

type Page = "dashboard" | "analytics" | "transactions" | "add-asset" | "auth" | "watchlist"

export default function Home() {
  const { data: session, status } = useSession()
  const [currentPage, setCurrentPage] = useState<Page>("dashboard")

  // Handle loading state if needed
  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (status === "unauthenticated" || !session) {
    return <AuthPage onLogin={() => { }} />
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-purple-50/30 to-blue-50/20 dark:from-slate-950 dark:via-purple-950/20 dark:to-blue-950/20">
      <Navigation
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        username={session.user?.name || session.user?.email || "User"}
        onLogout={() => signOut()}
      />

      <div className="container mx-auto px-4 pt-24 pb-10">
        {currentPage === "dashboard" && <DashboardPage />}
        {currentPage === "analytics" && <AnalyticsPage />}
        {currentPage === "transactions" && <TransactionsPage />}
        {currentPage === "watchlist" && <WatchlistPage />}
        {currentPage === "add-asset" && <AddAssetPage onAdded={() => setCurrentPage("dashboard")} />}
      </div>
    </main>
  )
}
