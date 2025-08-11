import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q")
  const pageToken = searchParams.get("pageToken") ?? ""
  if (!q) return NextResponse.json({ error: "Missing q" }, { status: 400 })
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return NextResponse.json({ error: "Missing API key" }, { status: 500 })

  const api = new URL("https://www.googleapis.com/youtube/v3/search")
  api.searchParams.set("key", key)
  api.searchParams.set("q", q)
  api.searchParams.set("part", "snippet")
  api.searchParams.set("type", "video")
  api.searchParams.set("maxResults", "25")
  if (pageToken) api.searchParams.set("pageToken", pageToken)

  const res = await fetch(api.toString(), { next: { revalidate: 60 } })
  if (!res.ok) {
    const text = await res.text()
    return NextResponse.json({ error: "YouTube API error", detail: text }, { status: 502 })
  }
  const json = await res.json()
  return NextResponse.json(json, {
    headers: {
      "Cache-Control": "s-maxage=60, stale-while-revalidate=300",
    },
  })
}
