import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(req: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const { quantity, avgPrice } = await req.json()
    const { id } = params

    const asset = await prisma.asset.update({
        where: { id },
        data: {
            quantity: parseFloat(quantity),
            avgPrice: parseFloat(avgPrice)
        }
    })

    return NextResponse.json(asset)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const { id } = params

    await prisma.asset.delete({
        where: { id }
    })

    return NextResponse.json({ message: "Deleted" })
}
