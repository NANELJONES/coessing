'use client'
import React, { useEffect, useState } from 'react'
import MediaTiles from './MediaTiles'
import { groupActivities } from '@/lib/activityGroups'

const SchoolActivities = ({ schoolId, onAvailability }) => {
  const [groups, setGroups] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!schoolId) return
    let cancelled = false
    setReady(false)
    setGroups([])
    onAvailability?.(false)

    const load = async () => {
      const collected = []
      let skip = 0
      let hasNext = true
      let preferredOrder = []
      try {
        const typesRes = await fetch('/api/activity-types', { cache: 'no-store' })
        const typesJson = await typesRes.json()
        if (typesJson.success && Array.isArray(typesJson.data)) {
          preferredOrder = typesJson.data.map((type) => type.activityName).filter(Boolean)
        }

        while (hasNext) {
          const res = await fetch(
            `/api/activities?schoolId=${encodeURIComponent(schoolId)}&first=24&skip=${skip}`,
            { cache: 'no-store' }
          )
          const json = await res.json()
          if (!json.success) throw new Error(json.message || 'Failed to load activities')
          const incoming = Array.isArray(json.data) ? json.data : []
          collected.push(...incoming)
          hasNext = Boolean(json.pageInfo?.hasNextPage)
          skip += 24
          if (!incoming.length) break
        }
        if (cancelled) return
        setGroups(
          groupActivities(collected, preferredOrder).map((group) => ({
            ...group,
            media: group.entries.flatMap((entry) => entry.gallery || []),
          }))
        )
      } catch (error) {
        console.error('Failed to fetch school activities', error)
        if (!cancelled) setGroups([])
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [schoolId])

  useEffect(() => {
    if (!ready) return
    onAvailability?.(groups.some((group) => group.media.length > 0))
  }, [ready, groups, onAvailability])

  if (!ready || !groups.length) return null

  return (
    <section id="activities" className="scroll-mt-28">
      <h2 className="!text-[3em] md:!text-[4em] leading-none mb-8">Project Track</h2>
      <div className="space-y-12">
        {groups.map((group) => (
          <div key={group.type}>
            <h3 className="text-xl md:text-2xl mb-4">{group.label}</h3>
            <MediaTiles items={group.media} />
          </div>
        ))}
      </div>
    </section>
  )
}

export default SchoolActivities
