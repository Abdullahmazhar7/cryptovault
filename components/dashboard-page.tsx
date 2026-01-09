"use client"

import { useEffect, useState } from "react"
import { TrendingUp, TrendingDown, Eye, EyeOff, Trash2 } from "lucide-react"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"
import { Pie } from "react-chartjs-2"
import { useRouter } from "next/navigation"

ChartJS.register(ArcElement, Tooltip, Legend)

interface Asset {
  id: string
  symbol: string
  name: string
  quantity: number
  avgPrice: number // entryPrice
  type: "CRYPTO" | "STOCK"
  currentPrice?: number
}

export default function DashboardPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [showBalance, setShowBalance] = useState(true)
  const [priceData, setPriceData] = useState<{ [key: string]: number }>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchAssets = async () => {
    try {
      const res = await fetch("/api/assets")
      if (!res.ok) throw new Error("Failed to fetch assets")
      const data = await res.json()
      setAssets(data)
    } catch (err) {
      console.error(err)
      setError("Failed to load portfolio")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssets()
  }, [])

  useEffect(() => {
    const fetchPrices = async () => {
      const cryptoSymbols = assets.filter((a) => a.type === "CRYPTO").map((a) => a.symbol.toLowerCase())
      if (cryptoSymbols.length === 0) return

      try {
        const ids = cryptoSymbols.map((s) => (s === "btc" ? "bitcoin" : s === "eth" ? "ethereum" : s)).join(",")
        const response = await fetch(`/api/prices?ids=${ids}`) // Use internal API
        if (!response.ok) throw new Error("Failed to fetch prices")
        const prices = await response.json()
        setPriceData(prices)
      } catch (error) {
        console.error("Error fetching prices:", error)
      }
    }

    if (assets.length > 0) {
      fetchPrices()
      const interval = setInterval(fetchPrices, 10000)
      return () => clearInterval(interval)
    }
  }, [assets])

  const totalValue = assets.reduce((sum, asset) => {
    // Fallback to avgPrice if no current price (e.g. for Stocks)
    const price = priceData[asset.symbol] || asset.currentPrice || asset.avgPrice || 0
    return sum + asset.quantity * price
  }, 0)

  const totalInvested = assets.reduce((sum, asset) => sum + asset.quantity * asset.avgPrice, 0)
  const totalGain = totalValue - totalInvested
  const gainPercentage = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/assets/${id}`, { method: "DELETE" })
      setAssets(assets.filter((a) => a.id !== id))
    } catch (error) {
      console.error("Failed to delete", error)
    }
  }

  const assetsByType = {
    crypto: assets
      .filter((a) => a.type === "CRYPTO")
      .reduce((sum, a) => sum + a.quantity * (priceData[a.symbol] || a.currentPrice || a.avgPrice || 0), 0),
    stock: assets
      .filter((a) => a.type === "STOCK")
      .reduce((sum, a) => sum + a.quantity * (priceData[a.symbol] || a.currentPrice || a.avgPrice || 0), 0),
  }

  const chartData = {
    labels: ["Crypto", "Stocks"],
    datasets: [
      {
        label: "Portfolio Allocation",
        data: [assetsByType.crypto, assetsByType.stock],
        backgroundColor: ["rgb(139, 92, 246)", "rgb(59, 130, 246)"],
        borderColor: ["rgba(139, 92, 246, 0.2)", "rgba(59, 130, 246, 0.2)"],
        borderWidth: 2,
      },
    ],
  }

  if (loading) return <div className="text-center py-10">Loading portfolio...</div>
  if (error) return <div className="text-center py-10 text-destructive">{error}</div>

  return (
    <div className="space-y-6">
      {/* Portfolio Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Balance Card */}
        <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary via-secondary to-accent rounded-2xl p-8 text-white shadow-xl">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-white/80 text-sm font-medium mb-2">Total Portfolio Balance</p>
              <div className="flex items-baseline gap-2">
                <button onClick={() => setShowBalance(!showBalance)} className="hover:opacity-80 transition-opacity">
                  {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
                <h2 className="text-4xl font-bold">{showBalance ? `$${totalValue.toFixed(2)}` : "••••••"}</h2>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-lg ${totalGain >= 0 ? "bg-green-400/20" : "bg-red-400/20"}`}>
              <p
                className={`text-sm font-semibold flex items-center gap-1 ${totalGain >= 0 ? "text-green-300" : "text-red-300"}`}
              >
                {totalGain >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {gainPercentage >= 0 ? "+" : ""}
                {gainPercentage.toFixed(2)}%
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-white/60 text-xs font-medium">Invested</p>
              <p className="text-lg font-semibold">${totalInvested.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-white/60 text-xs font-medium">Gain/Loss</p>
              <p className={`text-lg font-semibold ${totalGain >= 0 ? "text-green-300" : "text-red-300"}`}>
                {totalGain >= 0 ? "+" : ""}${totalGain.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Allocation Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <h3 className="font-bold mb-4">Asset Allocation</h3>
          {assets.length > 0 ? (
            <div className="h-32">
              <Pie data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Add assets to see allocation</p>
          )}
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg overflow-hidden">
        <h3 className="font-bold text-lg mb-4">Your Holdings</h3>
        {assets.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No assets yet. Add one to get started!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Asset</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Quantity</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Entry Price</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Current Price</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Total Value</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Gain/Loss</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => {
                  const currentPrice = priceData[asset.symbol] || asset.currentPrice || asset.avgPrice || 0
                  const totalValue = asset.quantity * currentPrice
                  const gain = totalValue - asset.quantity * asset.avgPrice
                  const gainPercent = asset.quantity > 0 ? (gain / (asset.quantity * asset.avgPrice)) * 100 : 0

                  return (
                    <tr key={asset.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-semibold">{asset.symbol}</p>
                          <p className="text-xs text-muted-foreground">{asset.name}</p>
                        </div>
                      </td>
                      <td className="text-right py-4 px-4">{asset.quantity.toFixed(4)}</td>
                      <td className="text-right py-4 px-4">${asset.avgPrice.toFixed(2)}</td>
                      <td className="text-right py-4 px-4">${currentPrice ? currentPrice.toFixed(2) : '-'}</td>
                      <td className="text-right py-4 px-4 font-semibold">${totalValue.toFixed(2)}</td>
                      <td
                        className={`text-right py-4 px-4 font-semibold ${gain >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                      >
                        {gain >= 0 ? "+" : ""}
                        {gainPercent.toFixed(2)}%
                      </td>
                      <td className="text-center py-4 px-4">
                        <button
                          onClick={() => handleDelete(asset.id)}
                          className="inline-flex items-center justify-center p-2 rounded-lg hover:bg-destructive/10 text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
