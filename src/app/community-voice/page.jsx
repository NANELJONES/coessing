'use client'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import Image from 'next/image'
import Layout from '../components/Layout'

const PAGE_SIZE = 10

const Page = () => {
  const [images, setImages] = useState([])
  const seenIdsRef = useRef(new Set())
  const seenUrlsRef = useRef(new Set())
  const [skip, setSkip] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const sentinelRef = useRef(null)

  const fetchVoices = useCallback(async () => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      const res = await fetch(`/api/community-voices?first=${PAGE_SIZE}&skip=${skip}`, { cache: 'no-store' })
      const json = await res.json()
      if (json.success) {
        const incoming = Array.isArray(json.data) ? json.data : []
        const batch = []
        for (const node of incoming) {
          if (!node?.id) continue
          if (seenIdsRef.current.has(node.id)) continue
          seenIdsRef.current.add(node.id)
          const files = Array.isArray(node.voice) ? node.voice : []
          for (let i = 0; i < files.length; i++) {
            const url = files[i]?.url
            if (!url || seenUrlsRef.current.has(url)) continue
            seenUrlsRef.current.add(url)
            batch.push({ url, key: `${node.id}-${i}`, mimeType: files[i]?.mimeType || '' })
          }
        }
        if (batch.length) setImages((prev) => [...prev, ...batch])
        setHasMore(json.pageInfo?.hasNextPage ?? false)
        setSkip((prev) => prev + PAGE_SIZE)
      }
    } catch (e) {
      console.error('Failed to fetch community voices', e)
    } finally {
      setLoading(false)
    }
  }, [skip, loading, hasMore])

  useEffect(() => {
    fetchVoices()
  }, [])

  useEffect(() => {
    if (!sentinelRef.current) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) fetchVoices()
      })
    }, { rootMargin: '200px' })
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [fetchVoices])

  return (
    <div className="min-h-screen w-full px-2 md:px-6 lg:px-8 py-8 bg-gradient-to-b from-primary_color to-[#103F56]">
      <div className="w-full gap-6 flex flex-col lg:grid lg:grid-cols-4">
        <div className="lg:sticky top-0 lg:h-screen flex flex-col border-b lg:border-b-0 lg:border-r border-white justify-between items-start lg:col-span-1 pb-6 lg:pb-0 gap-6">
          <div>
            <h1 className="text-white !text-[2em] sm:!text-[2.5em] md:!text-[3em] leading-none">Community</h1>
            <h1 className="text-white !text-[2.2em] sm:!text-[2.8em] md:!text-[4.5em] leading-none">Voices</h1>
          </div>
          <p className="text-white/80 text-sm max-w-sm">
            Scroll through the community voices of the students of COESSING.
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col pb-10">
          <Layout>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map(({ url, key, mimeType }) => {
                const video =
                  (mimeType || '').startsWith('video/') || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)
                return (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block w-full mb-4 h-auto break-inside-avoid"
                  >
                    {video ? (
                      <video src={url} controls playsInline className="w-full h-auto bg-black shadow" />
                    ) : (
                      <Image
                        src={url}
                        alt="voice"
                        width={1200}
                        height={800}
                        sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="w-full h-auto object-cover shadow"
                      />
                    )}
                  </a>
                )
              })}
            </div>
          </Layout>

          <div ref={sentinelRef} className="h-24" />

          {loading && <div className="text-white/80 mt-6">Loading more...</div>}
          {!hasMore && !loading && <div className="text-white/50 mt-6">No more voices.</div>}
        </div>
      </div>
    </div>
  )
}

export default Page
