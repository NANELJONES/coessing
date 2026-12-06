'use client'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import MediaTiles from '@/app/components/MediaTiles'
import { groupActivities } from '@/lib/activityGroups'

const PAGE_SIZE = 12

const Page = () => {
  const [schools, setSchools] = useState([])
  const [activityTypes, setActivityTypes] = useState([])
  const [schoolId, setSchoolId] = useState('all')
  const [activityType, setActivityType] = useState('all')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState('')
  const skipRef = useRef(0)
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(true)
  const sentinelRef = useRef(null)
  const requestRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [schoolsRes, typesRes] = await Promise.all([
          fetch('/api/schools?minimal=true&limit=100', { cache: 'no-store' }),
          fetch('/api/activity-types', { cache: 'no-store' }),
        ])
        const schoolsJson = await schoolsRes.json()
        const typesJson = await typesRes.json()
        if (cancelled) return
        if (schoolsJson.success) setSchools(Array.isArray(schoolsJson.data) ? schoolsJson.data : [])
        if (typesJson.success) setActivityTypes(Array.isArray(typesJson.data) ? typesJson.data : [])
      } catch (err) {
        console.error('Failed to load activity filters', err)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const fetchPage = useCallback(async (reset = false) => {
    if (reset) {
      requestRef.current += 1
      hasMoreRef.current = true
      skipRef.current = 0
    } else if (loadingRef.current || !hasMoreRef.current) {
      return
    }
    const requestId = requestRef.current
    loadingRef.current = true
    setLoading(true)
    setError('')
    const skip = reset ? 0 : skipRef.current
    try {
      const params = new URLSearchParams({
        first: String(PAGE_SIZE),
        skip: String(skip),
      })
      if (schoolId !== 'all') params.set('schoolId', schoolId)
      if (activityType !== 'all') params.set('activityType', activityType)
      const res = await fetch(`/api/activities?${params}`, { cache: 'no-store' })
      const json = await res.json()
      if (requestId !== requestRef.current) return
      if (!json.success) throw new Error(json.message || 'Failed to load activities')
      const incoming = Array.isArray(json.data) ? json.data : []
      setItems((prev) => (reset ? incoming : [...prev, ...incoming]))
      const more = Boolean(json.pageInfo?.hasNextPage)
      hasMoreRef.current = more
      setHasMore(more)
      skipRef.current = skip + PAGE_SIZE
    } catch (err) {
      if (requestId !== requestRef.current) return
      console.error(err)
      setError(err.message || 'Failed to load activities')
      hasMoreRef.current = false
      setHasMore(false)
    } finally {
      if (requestId === requestRef.current) {
        loadingRef.current = false
        setLoading(false)
      }
    }
  }, [schoolId, activityType])

  useEffect(() => {
    skipRef.current = 0
    hasMoreRef.current = true
    setHasMore(true)
    setItems([])
    fetchPage(true)
  }, [fetchPage])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchPage(false)
      },
      { rootMargin: '240px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [fetchPage, items.length, hasMore])

  const preferredOrder = useMemo(
    () => activityTypes.map((type) => type.activityName).filter(Boolean),
    [activityTypes]
  )
  const groups = useMemo(() => groupActivities(items, preferredOrder), [items, preferredOrder])

  return (
    <div className="min-h-screen w-full px-4 md:px-8 py-10 bg-gradient-to-b from-primary_color to-[#103F56]">
      <div className="mb-8 max-w-3xl">
        <h1 className="text-white !text-[2.4em] md:!text-[4.5em] leading-none">Project Track</h1>
        <p className="text-white/80 mt-4 max-w-2xl">
          Photos and videos from project tracks across COESSING schools.
        </p>
      </div>

      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          School
          <select
            value={schoolId}
            onChange={(event) => setSchoolId(event.target.value)}
            className="bg-[#103F56] text-white border border-white/40 px-3 py-2 min-w-[16rem]"
          >
            <option value="all">All schools</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.schoolName} · {school.schoolYear}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Activity type
          <select
            value={activityType}
            onChange={(event) => setActivityType(event.target.value)}
            className="bg-[#103F56] text-white border border-white/40 px-3 py-2 min-w-[16rem]"
          >
            <option value="all">All types</option>
            {activityTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.activityName}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="text-red-200 mb-4">{error}</p>}

      <div className="space-y-14">
        {groups.map((group) => (
          <section key={group.type}>
            <h2 className="text-white !text-[1.8em] md:!text-[2.4em] leading-none mb-6">{group.label}</h2>
            <div className="space-y-8">
              {group.entries.map((entry) => (
                <div key={entry.id} className="border border-white/15 bg-white/5 p-4">
                  {entry.schoolName && (
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <Link
                        href={`/schools/${entry.schoolSlug || entry.schoolId}`}
                        className="text-white text-lg hover:text-secondary_color"
                      >
                        {entry.schoolName}
                      </Link>
                      {entry.schoolYear ? <span className="text-white/60 text-sm">{entry.schoolYear}</span> : null}
                    </div>
                  )}
                  <MediaTiles items={entry.gallery} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div ref={sentinelRef} className="h-12" />
      {loading && <p className="text-white/70">Loading project tracks...</p>}
      {!loading && !error && !items.length && (
        <p className="text-white/60">No project tracks match these filters.</p>
      )}
    </div>
  )
}

export default Page
