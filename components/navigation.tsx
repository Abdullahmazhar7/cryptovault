"use client"

import { useRef, useEffect, useState } from "react"
import { BarChart3, Wallet, TrendingUp, Plus, LogOut, Menu, X, Eye } from "lucide-react"

interface NavigationProps {
  currentPage: string
  setCurrentPage: (page: any) => void
  username: string
  onLogout: () => void
}

import { signOut } from "next-auth/react"

export default function Navigation({ currentPage, setCurrentPage, username, onLogout }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Wallet },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "transactions", label: "History", icon: TrendingUp },
    { id: "watchlist", label: "Watchlist", icon: Eye }, // Reusing Eye icon for now or need import
    { id: "add-asset", label: "Add Asset", icon: Plus },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-primary/10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              CryptoVault
            </h1>
            <p className="text-xs text-muted-foreground">@{username}</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-300 ${currentPage === item.id
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "text-foreground hover:bg-muted"
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            )
          })}
          <button
            onClick={() => signOut()} // Use NextAuth signOut
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-destructive hover:bg-destructive/10 ml-4"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden">
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg hover:bg-muted">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          ref={menuRef}
          className="lg:hidden bg-card border-t border-border shadow-lg animate-in fade-in slide-in-from-top-2"
        >
          <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id)
                    setIsOpen(false)
                  }}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 w-full ${currentPage === item.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              )
            })}
            <button
              onClick={() => {
                signOut()
                setIsOpen(false)
              }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-destructive hover:bg-destructive/10 w-full"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
