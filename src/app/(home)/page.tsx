"use client"

import Link from "next/link"
import { useSession, signIn, signOut } from "next-auth/react"

import { useQuery } from "@tanstack/react-query"

async function fetchHistory() {
  const res = await fetch("/api/user/history")
  if (!res.ok) return []
  return res.json()
}

export default function HomePage() {
  const { data: session, status } = useSession()
  const { data: history } = useQuery({ queryKey: ["home-history"], queryFn: fetchHistory, enabled: !!session })

  return (
    <main className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">YouTube Overlay POC</h1>
        <div>
          {status === "loading" ? (
            <span className="text-sm text-gray-500">Loading…</span>
          ) : session ? (
            <div className="flex items-center gap-3">
              {session.user?.image && <img src={session.user.image} alt={session.user?.name ?? "User"} className="w-8 h-8 rounded-full" />}
              <span className="text-sm">Hi, {session.user?.name ?? session.user?.email}</span>
              <button className="px-3 py-1 rounded bg-gray-200" onClick={() => signOut()}>Sign out</button>
            </div>
          ) : (
            <button className="px-3 py-1 rounded bg-black text-white" onClick={() => signIn("google")}>Sign in with Google</button>
          )}
        </div>
      </header>

      <div className="space-x-4">
        <Link className="underline" href="/search">Search</Link>
        <Link className="underline" href="/library">Library</Link>
      </div>

      <section>
        <h2 className="text-lg font-medium mb-2">Continue watching</h2>
        {!session && <p className="text-sm text-gray-500">Sign in to see your watch history.</p>}
        <ul className="space-y-2">
          {history?.slice(0, 6).map((h: any) => (
            <li key={h.videoId} className="flex items-center gap-3">
              <Link className="underline" href={`/watch/${h.videoId}`}>{h.title || h.videoId}</Link>
              <span className="text-gray-500 text-sm">at {Math.round(h.positionSeconds)}s</span>
            </li>
          ))}
          {session && (!history || history.length === 0) && <li className="text-sm text-gray-500">No history yet.</li>}
        </ul>
      </section>
    </main>
  )
}
