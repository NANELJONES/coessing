'use client'
import React from 'react'
import MediaTiles from './MediaTiles'

function linkLabel(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    if (host.includes('youtu')) return 'YouTube'
    if (host.includes('instagram')) return 'Instagram'
    if (host.includes('arcgis') || host.includes('storymaps')) return 'StoryMap'
    if (host.includes('drive.google') || host.includes('docs.google')) return 'Drive'
    return host
  } catch {
    return 'Link'
  }
}

const ActivityTypeCard = ({ activity, tone = 'dark' }) => {
  if (!activity) return null

  const isDark = tone === 'dark'
  const titleClass = isDark ? 'text-white' : 'text-primary_color'
  const bodyClass = isDark ? 'text-white/75' : 'text-primary_color/75'
  const borderClass = isDark ? 'border-white/15 bg-white/5' : 'border-primary_color/15 bg-primary_color/[0.03]'
  const chipClass = isDark
    ? 'border-white/25 text-white/90 hover:bg-white/10'
    : 'border-primary_color/25 text-primary_color hover:bg-primary_color/5'
  const hasGallery = Boolean(activity.gallery?.length)
  const hasLinks = Boolean(activity.link?.length)

  return (
    <article className={`border p-3 md:p-4 ${borderClass}`}>
      <div className={hasGallery ? 'grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-4 lg:items-start' : ''}>
        <div className="min-w-0">
          <h2 className={`text-lg md:text-xl font-semibold leading-snug mb-2 ${titleClass}`}>
            {activity.activityName}
          </h2>
          {activity.description ? (
            <p className={`text-sm leading-relaxed ${bodyClass}`}>{activity.description}</p>
          ) : null}
        </div>

        {hasGallery ? (
          <div className="min-w-0">
            <MediaTiles items={activity.gallery} />
          </div>
        ) : null}
      </div>

      {hasLinks ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {activity.link.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center border px-2.5 py-1 text-xs transition-colors ${chipClass}`}
            >
              {linkLabel(url)}
            </a>
          ))}
        </div>
      ) : null}
    </article>
  )
}

export default ActivityTypeCard
