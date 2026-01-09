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
            transactions: {
                orderBy: {
                    date: 'desc'
                },
                include: {
                    asset: true
                }
            }
        }
    })

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 })

    return NextResponse.json(user.transactions)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const { type, amount, price, assetId, date } = await req.json()
    const user = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 })

    const total = parseFloat(amount) * parseFloat(price)

    const transaction = await prisma.transaction.create({
        data: {
            type,
            amount: parseFloat(amount),
            price: parseFloat(price),
            total,
            date: date ? new Date(date) : new Date(),
            assetId,
            userId: user.id
        }
    })

    // Optionally update asset quantity/avgPrice here implicitly, or leave it to frontend to call PUT asset
    // For a "fully operational" dashboard, updating asset automatically is better.

    const asset = await prisma.asset.findUnique({ where: { id: assetId } })
    if (asset) {
        let newQuantity = asset.quantity
        if (type === 'BUY') {
            newQuantity += parseFloat(amount)
            // Recalculate avg price (simple weighted average)
            // oldTotal + newTotal / newQuantity
            const oldTotalVal = asset.quantity * asset.avgPrice
            const newAvg = (oldTotalVal + total) / newQuantity
            await prisma.asset.update({
                where: { id: assetId },
                data: { quantity: newQuantity, avgPrice: newAvg }
            })
        } else if (type === 'SELL') {
            newQuantity -= parseFloat(amount)
            // Avg price usually doesn't change on sell in simple accounting, or it matches sell price? 
            // Typically avg cost basis doesn't change on sell.
            await prisma.asset.update({
                where: { id: assetId },
                data: { quantity: newQuantity }
            })
        }
    }

    return NextResponse.json(transaction)
}
