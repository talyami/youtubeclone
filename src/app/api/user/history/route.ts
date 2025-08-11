import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const items = await prisma.watchHistory.findMany({
    where: { userId: session.user.id },
    orderBy: { watchedAt: "desc" },
    take: 100,
  })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const { videoId, title, channelId, positionSeconds } = body || {}
  if (!videoId) return NextResponse.json({ error: "Missing videoId" }, { status: 400 })
  const up = await prisma.watchHistory.upsert({
    where: { userId_videoId: { userId: session.user.id, videoId } },
    create: {
      userId: session.user.id,
      videoId,
      title: title ?? "",
      channelId: channelId ?? "",
      positionSeconds: typeof positionSeconds === "number" ? positionSeconds : 0,
      watchedAt: new Date(),
    },
    update: {
      title: title ?? undefined,
      channelId: channelId ?? undefined,
      positionSeconds: typeof positionSeconds === "number" ? positionSeconds : undefined,
      watchedAt: new Date(),
    },
  })
  return NextResponse.json(up)
}
