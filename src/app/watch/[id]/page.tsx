"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

declare global {
  interface Window {
    YT?: any
    onYouTubeIframeAPIReady?: () => void
  }
}

function loadYouTubeAPI() {
  return new Promise<void>((resolve) => {
    if (window.YT && window.YT.Player) return resolve()
    const tag = document.createElement("script")
    tag.src = "https://www.youtube.com/iframe_api"
    window.onYouTubeIframeAPIReady = () => resolve()
    document.body.appendChild(tag)
  })
}

import { useParams } from "next/navigation"

export default function WatchPage() {
  const params = useParams<{ id: string }>()
  const id = (params as any)?.id as string
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<any>(null)
  const [overlayVisible, setOverlayVisible] = useState(false)
  const [hideTimer, setHideTimer] = useState<any>(null)
  const [autoplay, setAutoplay] = useState(true)
  const [ccEnabled, setCcEnabled] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [qualities, setQualities] = useState<string[]>([])
const [prefsLoaded, setPrefsLoaded] = useState(false)

  const [quality, setQuality] = useState<string | null>(null)

  useEffect(() => {
    let disposed = false
    ;(async () => {
      await loadYouTubeAPI()
      if (disposed) return
      const el = document.createElement("div")
      containerRef.current?.appendChild(el)
      playerRef.current = new window.YT.Player(el, {
        videoId: id,
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          cc_load_policy: ccEnabled ? 1 : 0,
        },
        events: {
          onReady: () => {
            try {
              const qs = playerRef.current.getAvailableQualityLevels?.() || []
              setQualities(qs)
              const sp = playerRef.current.getAvailablePlaybackRates?.() || [0.25, 0.5, 1, 1.5, 2]
              if (!sp.includes(speed)) setSpeed(1)
              if (autoplay) playerRef.current.playVideo?.()
            } catch {}
          },
        },
      })
      try {
        if (quality) playerRef.current?.setPlaybackQuality?.(quality)
        if (speed) playerRef.current?.setPlaybackRate?.(speed)
      } catch {}
    })()
    return () => {
      disposed = true
      try {
        playerRef.current?.destroy?.()
      } catch {}
    }
  }, [id])
  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch("/api/user/preferences")
        if (res.ok) {
          const pref = await res.json()
          if (typeof pref.autoplayEnabled === "boolean") setAutoplay(pref.autoplayEnabled)
          if (typeof pref.ccEnabled === "boolean") setCcEnabled(pref.ccEnabled)
          if (typeof pref.defaultSpeed === "number") setSpeed(pref.defaultSpeed)
          if (typeof pref.preferredQuality === "string") setQuality(pref.preferredQuality)
        }
      } finally {
        setPrefsLoaded(true)
      }
    })()
  }, [])

  useEffect(() => {
    let stopped = false
    const t = setInterval(async () => {
      try {
        if (!playerRef.current) return
        const pos = playerRef.current.getCurrentTime?.()
        if (typeof pos !== "number") return
        await fetch("/api/user/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoId: id, title: document.title, positionSeconds: pos }),
        })
      } catch {}
    }, 5000)
    return () => {
      stopped = true
      clearInterval(t)
    }
  }, [id])

  function showOverlay() {
    setOverlayVisible(true)
    if (hideTimer) clearTimeout(hideTimer)
    setHideTimer(setTimeout(() => setOverlayVisible(false), 2200))
  }

  function requestFullscreen() {
    const el = containerRef.current
    if (!el) return
    const anyEl: any = el
    ;(anyEl.requestFullscreen || anyEl.webkitRequestFullscreen || anyEl.msRequestFullscreen || anyEl.mozRequestFullScreen)?.call(anyEl)
  }

  function minimizeToMiniPlayer() {
    alert("Mini-player POC: will dock and show queue in a later step.")
  }

  async function toggleAutoplay() {
    setAutoplay((v) => !v)
    try {
      const next = !autoplay
      await fetch("/api/user/preferences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ autoplayEnabled: next }) })
    } catch {}
  }

  async function toggleCC() {
    try {
      const next = !ccEnabled
      setCcEnabled(next)
      await fetch("/api/user/preferences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ccEnabled: next }) })
    } catch {}
  }

  async function changeSpeed(v: number) {
    setSpeed(v)
    try {
      playerRef.current?.setPlaybackRate?.(v)
      await fetch("/api/user/preferences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ defaultSpeed: v }) })
    } catch {}
  }

  async function changeQuality(q: string) {
    setQuality(q)
    try {
      playerRef.current?.setPlaybackQuality?.(q)
      await fetch("/api/user/preferences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preferredQuality: q }) })
    } catch {}
  }

  return (
    <main className="p-0">
      <div
        className="relative bg-black"
        onClick={showOverlay}
      >
        <div ref={containerRef} className="w-full aspect-video" />
        {overlayVisible && (
          <div className="absolute top-0 left-0 right-0 flex items-center gap-2 p-2 bg-black/60 text-white">
            <button onClick={minimizeToMiniPlayer} className="px-2 py-1 rounded bg-white/10">Mini-player</button>
            <button onClick={toggleAutoplay} className="px-2 py-1 rounded bg-white/10">{autoplay ? "Autoplay: On" : "Autoplay: Off"}</button>
            <button onClick={toggleCC} className="px-2 py-1 rounded bg-white/10">{ccEnabled ? "CC: On" : "CC: Off"}</button>
            <div className="relative">
              <details className="group">
                <summary className="list-none px-2 py-1 rounded bg-white/10 cursor-pointer">Speed</summary>
                <div className="absolute mt-1 bg-black/80 border border-white/20 rounded p-2 space-x-2">
                  {[0.25,0.5,0.75,1,1.25,1.5,1.75,2].map((r) => (
                    <button key={r} onClick={() => changeSpeed(r)} className={`px-2 py-1 rounded ${speed===r?'bg-white text-black':'bg-white/10'}`}>{r}x</button>
                  ))}
                </div>
              </details>
            </div>
            <div className="relative">
              <details className="group">
                <summary className="list-none px-2 py-1 rounded bg-white/10 cursor-pointer">Quality</summary>
                <div className="absolute mt-1 bg-black/80 border border-white/20 rounded p-2 space-x-2">
                  {qualities.length ? qualities.map((q) => (
                    <button key={q} onClick={() => changeQuality(q)} className={`px-2 py-1 rounded ${quality===q?'bg-white text-black':'bg-white/10'}`}>{q}</button>
                  )) : <span className="text-xs text-gray-300">No levels reported</span>}
                </div>
              </details>
            </div>
            <button onClick={requestFullscreen} className="ml-auto px-2 py-1 rounded bg-white/10">Fullscreen</button>
            <div>
              <details>
                <summary className="px-2 py-1 rounded bg-white/10 cursor-pointer">Settings</summary>
                <div className="absolute right-2 mt-1 bg-black/80 border border-white/20 rounded p-2">
                  <p className="text-xs text-gray-200">More settings coming…</p>
                </div>
              </details>
            </div>
          </div>
        )}
      </div>
      <div className="p-4">
        <Link className="underline" href="/search">Back to search</Link>
      </div>
    </main>
  )
}
