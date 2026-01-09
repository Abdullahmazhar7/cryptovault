"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, TrendingDown } from "lucide-react"

interface Asset {
  id: string
  symbol: string
  name: string
  quantity: number
  avgPrice: number // Changed from entryPrice to avgPrice to match schema/API
  type: "CRYPTO" | "STOCK"
  currentPrice?: number
}

export default function AnalyticsPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [priceData, setPriceData] = useState<{ [key: string]: number }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await fetch("/api/assets")
        if (res.ok) {
          const data = await res.json()
          setAssets(data)
        }
      } catch (e) {
        console.error("Failed to fetch assets for analytics", e)
      } finally {
        setLoading(false)
      }
    }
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
    }
  }, [assets])

  const assetPerformance = assets.map((asset) => {
    const currentPrice = priceData[asset.symbol] || asset.currentPrice || 0
    // Use avgPrice as the cost basis
    const totalValue = asset.quantity * currentPrice
    const costBasis = asset.quantity * asset.avgPrice
    const gain = totalValue - costBasis
    const gainPercent = costBasis > 0 ? (gain / costBasis) * 100 : 0

    return {
      name: asset.symbol,
      value: totalValue,
      gain: gain,
      gainPercent: gainPercent,
    }
  })

  // Filter out zero value assets to avoid clutter? Optional.
  // const activeAssets = assetPerformance.filter(a => a.value > 0) 

  const COLORS = ["#8B5CF6", "#3B82F6", "#EC4899", "#F59E0B", "#10B981", "#06B6D4"]

  const topGainers = [...assetPerformance].sort((a, b) => b.gainPercent - a.gainPercent).slice(0, 5)

  const topLosers = [...assetPerformance].sort((a, b) => a.gainPercent - b.gainPercent).slice(0, 5)

  if (loading) return <div>Loading analysis...</div>

  return (
    <div className="space-y-6">
      {/* Performance Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Gainers */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Top Gainers
          </h3>
          <div className="space-y-3">
            {topGainers.length > 0 ? (
              topGainers.map((asset) => (
                <div key={asset.name} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-semibold">{asset.name}</p>
                    <p className="text-xs text-muted-foreground">${asset.value.toFixed(2)}</p>
                  </div>
                  <p className={`font-bold ${asset.gainPercent >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600"}`}>
                    {asset.gainPercent > 0 ? "+" : ""}{asset.gainPercent.toFixed(2)}%
                  </p>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">No assets to analyze</p>
            )}
          </div>
        </div>

        {/* Top Losers */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            Top Losers
          </h3>
          <div className="space-y-3">
            {topLosers.length > 0 ? (
              topLosers.map((asset) => (
                <div key={asset.name} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-semibold">{asset.name}</p>
                    <p className="text-xs text-muted-foreground">${asset.value.toFixed(2)}</p>
                  </div>
                  <p className={`font-bold ${asset.gainPercent < 0 ? "text-red-600 dark:text-red-400" : "text-green-600"}`}>
                    {asset.gainPercent.toFixed(2)}%
                  </p>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-4">No assets to analyze</p>
            )}
          </div>
        </div>
      </div>

      {/* Portfolio Distribution */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-6">Portfolio Distribution</h3>
        {assetPerformance.length > 0 && assetPerformance.some(a => a.value > 0) ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={assetPerformance}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => value > 0 ? `${name}` : ''}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {assetPerformance.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${(value as number).toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted-foreground text-center py-8">No data to display</p>
        )}
      </div>

      {/* Asset Comparison */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-6">Asset Values</h3>
        {assetPerformance.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={assetPerformance} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)" }}
                formatter={(value) => `$${(value as number).toFixed(2)}`}
              />
              <Bar dataKey="value" fill="rgb(139, 92, 246)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted-foreground text-center py-8">No data to display</p>
        )}
      </div>
    </div>
  )
}
