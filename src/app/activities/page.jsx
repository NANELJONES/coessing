'use client'
import React, { useEffect, useMemo, useState } from 'react'
import ActivityTypeCard from '@/app/components/ActivityTypeCard'

const Page = () => {
  const [activityTypes, setActivityTypes] = useState([])
  const [selectedType, setSelectedType] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/activity-types', { cache: 'no-store' })
        const json = await res.json()
        if (cancelled) return
        if (!json.success) throw new Error(json.message || 'Failed to load project tracks')
        setActivityTypes(Array.isArray(json.data) ? json.data : [])
      } catch (err) {
        if (cancelled) return
        console.error(err)
        setError(err.message || 'Failed to load project tracks')
        setActivityTypes([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const visibleTypes = useMemo(() => {
    if (selectedType === 'all') return activityTypes
    return activityTypes.filter((type) => type.id === selectedType)
  }, [activityTypes, selectedType])

  return (
    <div className="min-h-screen w-full px-2 md:px-6 lg:px-8 py-8 bg-gradient-to-b from-primary_color to-[#103F56]">
      <div className="w-full gap-6 flex flex-col lg:grid lg:grid-cols-4">
        <div className="lg:sticky top-0 lg:h-screen flex flex-col border-b lg:border-b-0 lg:border-r border-white justify-between items-start lg:col-span-1 pb-6 lg:pb-0 gap-6">
          <div>
            <h1 className="text-white !text-[2em] sm:!text-[2.5em] md:!text-[3em] leading-none">Project</h1>
            <h1 className="text-white !text-[2.2em] sm:!text-[2.8em] md:!text-[4.5em] leading-none">Tracks</h1>
          </div>
          <p className="text-white/80 text-sm max-w-sm">
            Explore Our Project Tracks to see the activities of group members during the summer schools
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-6 pb-10">
          <label className="flex flex-col gap-1 text-sm text-white/80">
            Activity type
            <select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
              className="bg-[#103F56] text-white border border-white/40 px-3 py-2 min-w-[16rem] max-w-full sm:max-w-xs"
            >
              <option value="all">All types</option>
              {activityTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.activityName}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="text-red-200">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleTypes.map((activity) => (
              <ActivityTypeCard key={activity.id} activity={activity} tone="dark" />
            ))}
          </div>

          {loading && <p className="text-white/70">Loading project tracks...</p>}
          {!loading && !error && !visibleTypes.length && (
            <p className="text-white/60">No project tracks match these filters.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Page
