"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ArrowUpRight, ArrowDownLeft, Calendar } from "lucide-react"

interface Transaction {
  id: string
  assetId: string
  // symbol and name are included in the relation response
  asset: {
    symbol: string
    name: string
  }
  type: "BUY" | "SELL"
  amount: number // Renamed from quantity
  price: number
  createdAt: string
  total?: number // calculated frontend side or returned by API if adjusted
}

interface Asset {
  id: string
  symbol: string
  name: string
  quantity: number
  avgPrice: number
  type: "CRYPTO" | "STOCK"
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    symbol: "", // This will temporarily hold the assetId for selection
    quantity: "", // Keep form field as quantity for user understanding
    price: "",
    type: "BUY" as const,
  })

  // Fetch Assets and Transactions on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assetsRes, transactionsRes] = await Promise.all([
          fetch("/api/assets"),
          fetch("/api/transactions")
        ])

        if (assetsRes.ok) {
          const assetsData = await assetsRes.json()
          setAssets(assetsData)
        }

        if (transactionsRes.ok) {
          const transactionsData = await transactionsRes.json()
          setTransactions(transactionsData)
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.symbol || !formData.quantity || !formData.price) {
      alert("Please fill in all fields")
      return
    }

    // formData.symbol actually holds assetId from the select
    const selectedAsset = assets.find((a) => a.id === formData.symbol)
    if (!selectedAsset) {
      alert("Asset not found")
      return
    }

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: selectedAsset.id,
          type: formData.type,
          amount: Number(formData.quantity), // Send as amount
          price: Number(formData.price),
        }),
      })

      if (!res.ok) throw new Error("Failed to record transaction")

      const newTransaction = await res.json()

      // Update local state to reflect change immediately (optimistic-ish)
      setTransactions([newTransaction, ...transactions])

      // Clear form
      setFormData({
        symbol: "",
        quantity: "",
        price: "",
        type: "BUY",
      })

      alert("Transaction recorded!")
    } catch (error) {
      console.error(error)
      alert("Error recording transaction")
    }
  }

  const totalBuyVolume = transactions
    .filter((t) => t.type === "BUY")
    .reduce((sum, t) => sum + (t.total || t.amount * t.price), 0)

  const totalSellVolume = transactions
    .filter((t) => t.type === "SELL")
    .reduce((sum, t) => sum + (t.total || t.amount * t.price), 0)

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Total Transactions</h3>
            <Calendar className="w-5 h-5 text-primary" />
          </div>
          <p className="text-3xl font-bold">{transactions.length}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Total Bought</h3>
            <ArrowDownLeft className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">${totalBuyVolume.toFixed(2)}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-muted-foreground">Total Sold</h3>
            <ArrowUpRight className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">${totalSellVolume.toFixed(2)}</p>
        </div>
      </div>

      {/* Add Transaction Form */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-4">Record Transaction</h3>
        <form onSubmit={handleAddTransaction} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Asset</label>
              <select
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select an asset</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.symbol} - {asset.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as "BUY" | "SELL" })}
                className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="BUY">Buy</option>
                <option value="SELL">Sell</option>
              </select>
            </div>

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
              <label className="block text-sm font-semibold mb-2">Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0.00"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-2.5 rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
          >
            Record Transaction
          </button>
        </form>
      </div>

      {/* Transactions List */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-lg">
        <h3 className="font-bold text-lg mb-4">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No transactions recorded yet</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => {
              // Calculate total if not provided by backend (depends on API response shape)
              const totalVal = transaction.total || (transaction.amount * transaction.price);

              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`p-2.5 rounded-lg ${transaction.type === "BUY"
                          ? "bg-green-500/20 text-green-600 dark:text-green-400"
                          : "bg-blue-500/20 text-blue-600 dark:text-blue-400"
                        }`}
                    >
                      {transaction.type === "BUY" ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">{transaction.asset?.symbol || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{transaction.amount.toFixed(4)} units</p>
                    <p className="text-xs text-muted-foreground">${totalVal.toFixed(2)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
