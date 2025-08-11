"use client"

import Link from "next/link"
import { useSession, signIn, signOut } from "next-auth/react"

export default function HomePage() {
  const { data: session, status } = useSession()

  return (
    <main className="p-6 space-y-4">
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

      <p className="text-sm text-gray-500">Sign in with Google to save preferences and history.</p>
    </main>
  )
}
