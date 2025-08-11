import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const videoId = searchParams.get("videoId")
  const pageToken = searchParams.get("pageToken") ?? ""
  if (!videoId) return NextResponse.json({ error: "Missing videoId" }, { status: 400 })
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return NextResponse.json({ error: "Missing API key" }, { status: 500 })

  const api = new URL("https://www.googleapis.com/youtube/v3/commentThreads")
  api.searchParams.set("key", key)
  api.searchParams.set("part", "snippet,replies")
  api.searchParams.set("videoId", videoId)
  api.searchParams.set("maxResults", "20")
  if (pageToken) api.searchParams.set("pageToken", pageToken)

  const res = await fetch(api.toString(), { cache: "no-store" })
  if (!res.ok) {
    const text = await res.text()
    return NextResponse.json({ error: "YouTube API error", detail: text }, { status: 502 })
  }
  return NextResponse.json(await res.json(), {
    headers: { "Cache-Control": "s-maxage=120, stale-while-revalidate=600" },
  })
}
