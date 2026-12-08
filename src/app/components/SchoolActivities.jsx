'use client'
import React, { useEffect, useState } from 'react'
import ActivityTypeCard from './ActivityTypeCard'

const SchoolActivities = ({ onAvailability }) => {
  const [activities, setActivities] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    setReady(false)
    setActivities([])
    onAvailability?.(false)

    const load = async () => {
      try {
        const res = await fetch('/api/activity-types', { cache: 'no-store' })
        const json = await res.json()
        if (cancelled) return
        if (!json.success) throw new Error(json.message || 'Failed to load activities')
        setActivities(Array.isArray(json.data) ? json.data : [])
      } catch (error) {
        console.error('Failed to fetch school activities', error)
        if (!cancelled) setActivities([])
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    load()
    return () => {
      cancelled = true
    }
    // Site-level activity types are shared across schools (no school-year attribution).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready) return
    onAvailability?.(activities.length > 0)
  }, [ready, activities, onAvailability])

  if (!ready || !activities.length) return null

  return (
    <section id="activities" className="scroll-mt-28">
      <h2 className="!text-[3em] md:!text-[4em] leading-none mb-2">Project Tracks</h2>
      <p className="text-primary_color/80 text-sm max-w-2xl mb-6">
        Explore Our Project Tracks to see the activities of group members during the summer schools
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {activities.map((activity) => (
          <ActivityTypeCard key={activity.id} activity={activity} tone="light" />
        ))}
      </div>
    </section>
  )
}

export default SchoolActivities
