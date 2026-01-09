"use client"

import { useEffect, useState } from "react"
import { Trash2, Plus, TrendingUp, TrendingDown, Search } from "lucide-react"

interface WatchlistItem {
    id: string
    symbol: string
    name: string
    type: string
}

export default function WatchlistPage() {
    const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
    const [prices, setPrices] = useState<{ [key: string]: any }>({}) // Store price & change
    const [loading, setLoading] = useState(true)

    // Add dialog state
    const [isAdding, setIsAdding] = useState(false)
    const [newSymbol, setNewSymbol] = useState("")
    const [newName, setNewName] = useState("")

    const fetchWatchlist = async () => {
        try {
            const res = await fetch("/api/watchlist")
            if (res.ok) {
                const data = await res.json()
                setWatchlist(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchWatchlist()
    }, [])

    useEffect(() => {
        const fetchPrices = async () => {
            if (watchlist.length === 0) return

            const cryptoSymbols = watchlist
                .filter((i) => i.type === "CRYPTO")
                .map((i) => i.symbol.toLowerCase())

            if (cryptoSymbols.length === 0) return

            try {
                const ids = cryptoSymbols.map((s) => (s === "btc" ? "bitcoin" : s === "eth" ? "ethereum" : s)).join(",")
                // Use our proxy
                const response = await fetch(`/api/prices?ids=${ids}`)
                // Note: Our proxy currently only returns simple price { "BTC": 50000 }
                // To show 24h change we would need to upgrade the proxy or call CoinGecko directly in a better way.
                // For now, let's just show Price. 
                // If we want change %, we need to update api/prices to include include_24hr_change=true

                if (response.ok) {
                    const data = await response.json()
                    setPrices(data)
                }
            } catch (error) {
                console.error("Error fetching prices:", error)
            }
        }

        if (watchlist.length > 0) {
            fetchPrices()
        }
    }, [watchlist])

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newSymbol) return

        try {
            const res = await fetch("/api/watchlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    symbol: newSymbol.toUpperCase(),
                    name: newName || newSymbol.toUpperCase(),
                    type: "CRYPTO" // Default to Crypto for now
                })
            })

            if (res.ok) {
                const item = await res.json()
                setWatchlist([...watchlist, item])
                setIsAdding(false)
                setNewSymbol("")
                setNewName("")
            } else {
                alert("Failed to add or item exists")
            }
        } catch (e) {
            console.error(e)
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await fetch(`/api/watchlist/${id}`, { method: "DELETE" })
            setWatchlist(watchlist.filter(w => w.id !== id))
        } catch (e) {
            console.error(e)
        }
    }

    if (loading) return <div>Loading watchlist...</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">My Watchlist</h2>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Add Coin
                </button>
            </div>

            {isAdding && (
                <div className="bg-card border border-border p-6 rounded-2xl shadow-lg animate-in fade-in slide-in-from-top-2">
                    <form onSubmit={handleAdd} className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-2">Symbol (e.g. BTC)</label>
                            <input
                                value={newSymbol}
                                onChange={e => setNewSymbol(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg bg-input border border-border focus:border-primary focus:outline-none"
                                placeholder="BTC"
                                required
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-2">Name (Optional)</label>
                            <input
                                value={newName}
                                onChange={e => setNewName(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg bg-input border border-border focus:border-primary focus:outline-none"
                                placeholder="Bitcoin"
                            />
                        </div>
                        <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700">
                            Save
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {watchlist.map(item => {
                    const price = prices[item.symbol] || 0
                    return (
                        <div key={item.id} className="bg-card border border-border p-5 rounded-xl shadow hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg">{item.symbol}</h3>
                                    <p className="text-sm text-muted-foreground">{item.name}</p>
                                </div>
                                <button onClick={() => handleDelete(item.id)} className="text-muted-foreground hover:text-destructive">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="mt-4 flex items-baseline gap-2">
                                <span className="text-2xl font-bold">
                                    {price > 0 ? `$${price.toLocaleString()}` : "Loading..."}
                                </span>
                            </div>
                        </div>
                    )
                })}

                {watchlist.length === 0 && !isAdding && (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                        Your watchlist is empty. Add some coins to keep track! 🚀
                    </div>
                )}
            </div>
        </div>
    )
}
