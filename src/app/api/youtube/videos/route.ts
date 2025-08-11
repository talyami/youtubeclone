import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return NextResponse.json({ error: "Missing API key" }, { status: 500 })
  const api = new URL("https://www.googleapis.com/youtube/v3/videos")
  api.searchParams.set("key", key)
  api.searchParams.set("id", id)
  api.searchParams.set("part", "snippet,contentDetails,statistics")
  const res = await fetch(api.toString(), { next: { revalidate: 120 } })
  if (!res.ok) return NextResponse.json({ error: "YouTube API error" }, { status: 502 })
  return NextResponse.json(await res.json())
}
