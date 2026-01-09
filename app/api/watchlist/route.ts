import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            watchlist: true
        }
    })

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 })

    return NextResponse.json(user.watchlist)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const { symbol, name, type } = await req.json()
    const user = await prisma.user.findUnique({ where: { email: session.user.email } })

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 })

    try {
        const item = await prisma.watchlist.create({
            data: {
                symbol,
                name,
                type: type || "CRYPTO",
                userId: user.id
            }
        })
        return NextResponse.json(item)
    } catch (error) {
        // Handle unique constraint violation (already in watchlist)
        return NextResponse.json({ message: "Item already in watchlist" }, { status: 400 })
    }
}
