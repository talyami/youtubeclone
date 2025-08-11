"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

async function searchYouTube(q: string, pageToken?: string) {
  const params = new URLSearchParams({ q })
  if (pageToken) params.set("pageToken", pageToken)
  const res = await fetch(`/api/youtube/search?${params.toString()}`)
  if (!res.ok) throw new Error("Search failed")
  return res.json()
}

export default function SearchPage() {
  const params = useSearchParams()
  const [query, setQuery] = useState("")
  const [submitted, setSubmitted] = useState("")
  useEffect(() => {
    const q = params.get("q")?.trim() ?? ""
    if (q) {
      setQuery(q)
      setSubmitted(q)
    }
  }, [params])
  const { data, isFetching, error } = useQuery({
    queryKey: ["search", submitted],
    queryFn: () => searchYouTube(submitted),
    enabled: submitted.length > 0,
  })

  return (
    <main className="p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSubmitted(query.trim())
        }}
        className="flex gap-2"
      >
        <input
          className="border px-3 py-2 rounded w-full"
          placeholder="Search videos"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="px-4 py-2 rounded bg-black text-white" type="submit">
          Search
        </button>
      </form>

      {isFetching && <p className="mt-4">Loading…</p>}
      {error && <p className="mt-4 text-red-600">Error: {(error as Error).message}</p>}

      <ul className="mt-6 space-y-3">
        {data?.items?.map((it: any) => {
          const vid = it.id?.videoId
          const title = it.snippet?.title
          const thumb = it.snippet?.thumbnails?.medium?.url
          return (
            <li key={vid} className="flex gap-3 items-center">
              {thumb && <img src={thumb} alt={title} className="w-40 h-24 object-cover rounded" />}
              <div className="flex-1">
                <Link className="font-medium underline" href={`/watch/${vid}`}>{title}</Link>
                <p className="text-sm text-gray-500">{it.snippet?.channelTitle}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
