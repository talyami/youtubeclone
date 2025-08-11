"use client"

import { useQuery } from "@tanstack/react-query"
import Link from "next/link"

async function fetchHistory() {
  const res = await fetch("/api/user/history")
  if (!res.ok) throw new Error("Failed to load history")
  return res.json()
}

export default function LibraryPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["history"], queryFn: fetchHistory })

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Library</h1>
      {isLoading && <p>Loading…</p>}
      {error && <p className="text-red-600">Failed to load history</p>}
      <ul className="space-y-2">
        {data?.map((h: any) => (
          <li key={h.videoId} className="flex items-center gap-3">
            <Link className="underline" href={`/watch/${h.videoId}`}>{h.title || h.videoId}</Link>
            <span className="text-gray-500 text-sm">at {Math.round(h.positionSeconds)}s</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
