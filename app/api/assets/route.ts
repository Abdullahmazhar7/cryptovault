import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Get user by email to get ID
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            assets: true
        }
    })

    if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    return NextResponse.json(user.assets)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.email) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { symbol, name, quantity, avgPrice, type } = await req.json()

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    // Check if asset already exists for user
    const existing = await prisma.asset.findUnique({
        where: {
            userId_symbol: {
                userId: user.id,
                symbol: symbol.toUpperCase()
            }
        }
    })

    if (existing) {
        // Update quantity and avg price if needed, or just return error
        // For simplicity in this endpoint, we'll return error and expect user to use PUT or a specific "add more" flow
        // But for "lazy" users, we can just upsert. Let's do upsert-like logic
        // Actually, let's just return 400 and say "Asset exists, please update it"
        return NextResponse.json({ message: "Asset already exists" }, { status: 400 })
    }

    const asset = await prisma.asset.create({
        data: {
            symbol: symbol.toUpperCase(),
            name,
            quantity: parseFloat(quantity),
            avgPrice: parseFloat(avgPrice),
            type,
            userId: user.id
        }
    })

    return NextResponse.json(asset)
}
