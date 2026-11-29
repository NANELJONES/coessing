'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import MediaTiles from './MediaTiles'

const PAGE_SIZE = 9

const SchoolGallery = ({ schoolId, onAvailability }) => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [ready, setReady] = useState(false)
  const skipRef = useRef(0)
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(true)
  const seenRef = useRef(new Set())
  const sentinelRef = useRef(null)
  const onAvailabilityRef = useRef(onAvailability)
  onAvailabilityRef.current = onAvailability

  const fetchPage = useCallback(async () => {
    if (!schoolId || loadingRef.current || !hasMoreRef.current) return
    loadingRef.current = true
    setLoading(true)
    const skip = skipRef.current
    try {
      const res = await fetch(
        `/api/school-gallery?id=${encodeURIComponent(schoolId)}&first=${PAGE_SIZE}&skip=${skip}`,
        { cache: 'no-store' }
      )
      const json = await res.json()
      if (!json.success) throw new Error(json.message || 'Failed to load gallery')

      const incoming = Array.isArray(json.data) ? json.data : []
      const unique = incoming.filter((item) => {
        if (!item?.url || seenRef.current.has(item.url)) return false
        seenRef.current.add(item.url)
        return true
      })
      if (unique.length) setItems((prev) => [...prev, ...unique])
      const more = Boolean(json.pageInfo?.hasNextPage)
      hasMoreRef.current = more
      setHasMore(more)
      skipRef.current = skip + PAGE_SIZE
    } catch (error) {
      console.error('Failed to fetch school gallery', error)
      hasMoreRef.current = false
      setHasMore(false)
    } finally {
      loadingRef.current = false
      setLoading(false)
      setReady(true)
    }
  }, [schoolId])

  useEffect(() => {
    skipRef.current = 0
    hasMoreRef.current = true
    seenRef.current = new Set()
    loadingRef.current = false
    setItems([])
    setHasMore(true)
    setReady(false)
    fetchPage()
  }, [fetchPage])

  useEffect(() => {
    if (!ready) return
    onAvailabilityRef.current?.(items.length > 0)
  }, [ready, items.length])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || !ready) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchPage()
      },
      { rootMargin: '280px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [fetchPage, items.length, hasMore, ready])

  if (!schoolId || !items.length) return null

  return (
    <div className="space-y-4">
      <MediaTiles items={items} />
      <div ref={sentinelRef} className="h-8" />
      {loading && <p className="text-sm text-primary_color/60">Loading more photos...</p>}
    </div>
  )
}

export default SchoolGallery
