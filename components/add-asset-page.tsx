"use client"

import type React from "react"
import { useState } from "react"
import { Plus, Search } from "lucide-react"

interface AddAssetPageProps {
  onAdded: () => void
}

export default function AddAssetPage({ onAdded }: AddAssetPageProps) {
  const [formData, setFormData] = useState({
    symbol: "",
    name: "",
    quantity: "",
    entryPrice: "",
    type: "CRYPTO" as const,
    currentPrice: "",
  })
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)

  const cryptoSuggestions = [
    { symbol: "BTC", name: "Bitcoin" },
    { symbol: "ETH", name: "Ethereum" },
    { symbol: "ADA", name: "Cardano" },
    { symbol: "SOL", name: "Solana" },
    { symbol: "XRP", name: "Ripple" },
    { symbol: "DOGE", name: "Dogecoin" },
  ]

  const stockSuggestions = [
    { symbol: "AAPL", name: "Apple Inc." },
    { symbol: "GOOGL", name: "Alphabet Inc." },
    { symbol: "MSFT", name: "Microsoft Corporation" },
    { symbol: "TSLA", name: "Tesla Inc." },
    { symbol: "AMZN", name: "Amazon.com Inc." },
    { symbol: "NVDA", name: "NVIDIA Corporation" },
  ]

  const handleSymbolChange = (value: string) => {
    setFormData({ ...formData, symbol: value.toUpperCase() })

    const list = formData.type === "CRYPTO" ? cryptoSuggestions : stockSuggestions
    const filtered = list.filter(
      (item) => item.symbol.includes(value.toUpperCase()) || item.name.toLowerCase().includes(value.toLowerCase()),
    )
    setSuggestions(filtered)
    setShowSuggestions(value.length > 0)
  }

  const handleSuggestionClick = (suggestion: any) => {
    setFormData({
      ...formData,
      symbol: suggestion.symbol,
      name: suggestion.name,
    })
    setShowSuggestions(false)
    setSuggestions([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.symbol || !formData.name || !formData.quantity || !formData.entryPrice) {
      alert("Please fill in all fields")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: formData.symbol,
          name: formData.name,
          quantity: formData.quantity,
          avgPrice: formData.entryPrice, // Map entryPrice to avgPrice
          type: formData.type,
        })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || "Failed to add asset")
      }

      setFormData({
        symbol: "",
        name: "",
        quantity: "",
        entryPrice: "",
        type: "CRYPTO",
        currentPrice: "",
      })

      alert("Asset added successfully!")
      onAdded()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
        <h2 className="text-3xl font-bold mb-2">Add New Asset</h2>
        <p className="text-muted-foreground mb-8">Add crypto or stocks to your portfolio</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type Selection */}
          <div>
            <label className="block text-sm font-semibold mb-3">Asset Type</label>
            <div className="grid grid-cols-2 gap-4">
              {(["CRYPTO", "STOCK"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, type })}
                  className={`py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${formData.type === type
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "bg-muted hover:bg-muted/80"
                    }`}
                >
                  {type === "CRYPTO" ? "🪙 Cryptocurrency" : "📈 Stock"}
                </button>
              ))}
            </div>
          </div>

          {/* Symbol Input with Suggestions */}
          <div className="relative">
            <label className="block text-sm font-semibold mb-2">Symbol</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <input
                type="text"
                value={formData.symbol}
                onChange={(e) => handleSymbolChange(e.target.value)}
                onFocus={() => formData.symbol && setShowSuggestions(true)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="BTC, ETH, AAPL..."
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-10">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.symbol}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-2.5 hover:bg-muted transition-colors border-b border-border/50 last:border-b-0"
                  >
                    <p className="font-semibold">{suggestion.symbol}</p>
                    <p className="text-xs text-muted-foreground">{suggestion.name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-sm font-semibold mb-2">Asset Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Bitcoin, Ethereum, Apple Inc..."
            />
          </div>

          {/* Grid for Number Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Quantity</label>
              <input
                type="number"
                step="0.0001"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0.5"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Entry Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.entryPrice}
                onChange={(e) => setFormData({ ...formData, entryPrice: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
            {loading ? "Adding..." : "Add to Portfolio"}
          </button>
        </form>
      </div>
    </div>
  )
}
