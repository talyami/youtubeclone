import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const pref = await prisma.userPreference.findUnique({ where: { userId: session.user.id } })
  return NextResponse.json(pref ?? {})
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const data = {
    autoplayEnabled: typeof body.autoplayEnabled === "boolean" ? body.autoplayEnabled : undefined,
    ccEnabled: typeof body.ccEnabled === "boolean" ? body.ccEnabled : undefined,
    defaultSpeed: typeof body.defaultSpeed === "number" ? body.defaultSpeed : undefined,
    preferredQuality: typeof body.preferredQuality === "string" ? body.preferredQuality : undefined,
  }
  const cleaned = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))
  const pref = await prisma.userPreference.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, autoplayEnabled: false, ccEnabled: false, defaultSpeed: 1, preferredQuality: null, ...cleaned },
    update: cleaned,
  })
  return NextResponse.json(pref)
}
