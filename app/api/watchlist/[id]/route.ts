import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session || !session?.user?.email) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Ensure the user owns this watchlist item
    const existing = await prisma.watchlist.findUnique({
        where: { id: params.id },
        include: { user: true }
    })

    if (!existing) {
        return NextResponse.json({ message: "Item not found" }, { status: 404 })
    }

    if (existing.user.email !== session.user.email) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }

    await prisma.watchlist.delete({
        where: { id: params.id }
    })

    return NextResponse.json({ message: "Deleted successfully" })
}
