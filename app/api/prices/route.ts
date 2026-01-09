import { NextResponse } from "next/server"

let priceCache: { [key: string]: number } = {}
let lastFetchTime = 0
const CACHE_DURATION = 60 * 1000 // 1 minute cache

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const ids = searchParams.get("ids")

    if (!ids) {
        return NextResponse.json({ message: "Missing ids parameter" }, { status: 400 })
    }

    const now = Date.now()

    // Simple caching strategy: if cache is fresh, return it
    if (now - lastFetchTime < CACHE_DURATION && Object.keys(priceCache).length > 0) {
        // Check if we have all requested IDs in cache (simplified check)
        // For this simple app, we'll just return the whole cache or re-fetch if it's old
        // A more robust solution would check specific IDs, but CoinGecko batch is easier to just re-fetch occasionally
        return NextResponse.json(priceCache)
    }

    try {
        const coingeckoUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
        const response = await fetch(coingeckoUrl)

        if (!response.ok) {
            // If rate limited, return cached data if available, even if old
            if (Object.keys(priceCache).length > 0) {
                console.warn("CoinGecko rate limited, returning stale cache")
                return NextResponse.json(priceCache)
            }
            throw new Error(`CoinGecko API error: ${response.statusText}`)
        }

        const data = await response.json()
        const newPrices: { [key: string]: number } = {}

        // Normalize data
        Object.entries(data).forEach(([key, value]: [string, any]) => {
            const symbol = key === "bitcoin" ? "BTC" : key === "ethereum" ? "ETH" : key.toUpperCase()
            newPrices[symbol] = value.usd || 0
        })

        // Merge with existing cache
        priceCache = { ...priceCache, ...newPrices }
        lastFetchTime = now

        return NextResponse.json(newPrices)
    } catch (error) {
        console.error("Failed to fetch prices:", error)
        // Fallback to cache if available
        if (Object.keys(priceCache).length > 0) {
            return NextResponse.json(priceCache)
        }
        return NextResponse.json({ message: "Failed to fetch prices" }, { status: 500 })
    }
}
