'use client'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { RichText } from '@graphcms/rich-text-react-renderer'
import { HiX } from 'react-icons/hi'
import MediaTiles from './MediaTiles'

function truncateText(value, max = 40) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (text.length <= max) return text
  return `${text.slice(0, max).trimEnd()}…`
}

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

const overlayType = {
  h1: { fontSize: '1.75rem', lineHeight: 1.25, margin: '1.25rem 0 0.75rem', color: '#fff' },
  h2: { fontSize: '1.5rem', lineHeight: 1.3, margin: '1.15rem 0 0.65rem', color: '#fff' },
  h3: { fontSize: '1.3rem', lineHeight: 1.35, margin: '1rem 0 0.55rem', color: '#fff' },
  h4: { fontSize: '1.15rem', lineHeight: 1.4, margin: '0.9rem 0 0.5rem', color: '#fff' },
  h5: { fontSize: '1.05rem', lineHeight: 1.45, margin: '0.8rem 0 0.45rem', color: '#fff' },
  h6: { fontSize: '0.95rem', lineHeight: 1.5, margin: '0.7rem 0 0.4rem', color: '#fff' },
  body: { fontSize: '0.875rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.88)' },
}

const overlayRenderers = {
  p: ({ children }) => <p className="mb-4" style={overlayType.body}>{children}</p>,
  bold: ({ children }) => <strong className="font-semibold" style={{ color: '#fff' }}>{children}</strong>,
  italic: ({ children }) => <em className="italic" style={{ color: 'rgba(255,255,255,0.75)' }}>{children}</em>,
  ul: ({ children }) => (
    <ul className="list-disc list-inside mb-4 space-y-1" style={overlayType.body}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-inside mb-4 space-y-1" style={overlayType.body}>{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed" style={overlayType.body}>{children}</li>,
  h1: ({ children }) => <h1 style={overlayType.h1}>{children}</h1>,
  h2: ({ children }) => <h2 style={overlayType.h2}>{children}</h2>,
  h3: ({ children }) => <h3 style={overlayType.h3}>{children}</h3>,
  h4: ({ children }) => <h4 style={overlayType.h4}>{children}</h4>,
  h5: ({ children }) => <h5 style={overlayType.h5}>{children}</h5>,
  h6: ({ children }) => <h6 style={overlayType.h6}>{children}</h6>,
  blockquote: ({ children }) => (
    <blockquote
      className="border-l-4 border-secondary_color pl-4 italic my-4"
      style={{ ...overlayType.body, color: 'rgba(255,255,255,0.75)' }}
    >
      {children}
    </blockquote>
  ),
  a: ({ children, href, openInNewTab }) => (
    <a
      href={href}
      target={openInNewTab ? '_blank' : '_self'}
      rel={openInNewTab ? 'noopener noreferrer' : undefined}
      className="font-semibold hover:underline"
      style={{ color: 'var(--color-secondary_color)' }}
    >
      {children}
    </a>
  ),
  img: (props) => {
    const src = props?.src || props?.url
    if (!src) return null
    return (
      <figure className="my-5 block w-full">
        <img
          src={src}
          alt={props?.altText || props?.title || props?.alt || 'Activity image'}
          className="block w-full h-auto object-contain"
          loading="lazy"
        />
      </figure>
    )
  },
  Asset: {
    image: (props) => {
      const src = props?.url || props?.src
      if (!src) return null
      return (
        <figure className="my-5 block w-full">
          <img
            src={src}
            alt={props?.altText || props?.title || props?.alt || 'Activity image'}
            className="block w-full h-auto object-contain"
            loading="lazy"
          />
        </figure>
      )
    },
  },
}

const ActivityTypeCard = ({ activity, tone = 'dark' }) => {
  const [open, setOpen] = useState(false)
  if (!activity) return null

  const isDark = tone === 'dark'
  const cover = activity.gallery?.[0]
  const excerpt = truncateText(activity.description, 40)
  const hasDetailed = Boolean(activity.detailedDescription)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openCard = () => setOpen(true)

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={openCard}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openCard()
          }
        }}
        className={`group w-full cursor-pointer overflow-hidden border transition-colors !rounded-none !p-0 !bg-none ${
          isDark
            ? 'border-white/20 bg-white/5 hover:bg-white/10'
            : 'border-primary_color/20 bg-white hover:border-primary_color/40'
        }`}
        style={{ borderRadius: 0, backgroundImage: 'none', padding: 0 }}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/20">
          {cover?.url ? (
            <Image
              src={cover.url}
              alt={activity.activityName || 'Project track'}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className={`absolute inset-0 flex items-center justify-center text-xs ${
                isDark ? 'text-white/40' : 'text-primary_color/40'
              }`}
            >
              No image
            </div>
          )}
        </div>
        <div className="p-3 text-left">
          <p
            className={`font-medium leading-snug mb-1 ${
              isDark ? 'text-white' : 'text-primary_color'
            }`}
            style={{ fontSize: '1.05rem', lineHeight: 1.35 }}
          >
            {activity.activityName}
          </p>
          {excerpt ? (
            <p
              className={`leading-relaxed ${isDark ? 'text-white/65' : 'text-primary_color/65'}`}
              style={{ fontSize: '0.8em' }}
            >
              {excerpt}
            </p>
          ) : (
            <p
              className={isDark ? 'text-white/40' : 'text-primary_color/40'}
              style={{ fontSize: '0.8em' }}
            >
              View details
            </p>
          )}
        </div>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={activity.activityName || 'Project track details'}
        >
          <div
            className="absolute inset-x-0 bottom-0 top-0 md:inset-4 md:top-6 md:bottom-6 mx-auto max-w-4xl overflow-y-auto bg-[#0d3344] border border-white/15"
            onClick={(event) => event.stopPropagation()}
            style={{ borderRadius: 0 }}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#0d3344]/95 px-4 py-4 md:px-6 backdrop-blur">
              <h2 className="text-white text-lg md:text-xl font-semibold leading-snug pr-4">
                {activity.activityName}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close details"
                className="gallery-lightbox-close !static !inset-auto shrink-0"
              >
                <span className="flex h-10 w-10 items-center justify-center border border-white/70 bg-black/55 text-white">
                  <HiX className="h-5 w-5" />
                </span>
              </button>
            </div>

            <div className="px-4 py-5 md:px-6 md:py-6 space-y-6">
              {hasDetailed ? (
                <div className="activity-rich-text" style={{ color: '#fff' }}>
                  <RichText content={activity.detailedDescription} renderers={overlayRenderers} />
                </div>
              ) : activity.description ? (
                <p className="text-sm md:text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.88)' }}>
                  {activity.description}
                </p>
              ) : null}

              {activity.gallery?.length ? (
                <div>
                  <h3 className="text-white/60 text-xs uppercase tracking-wide mb-3">Gallery</h3>
                  <MediaTiles items={activity.gallery} />
                </div>
              ) : null}

              {activity.link?.length ? (
                <div>
                  <h3 className="text-white/60 text-xs uppercase tracking-wide mb-3">Explore more</h3>
                  <div className="flex flex-wrap gap-2">
                    {activity.link.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center border border-white/25 px-2.5 py-1 text-xs text-white/90 hover:bg-white/10"
                        style={{ borderRadius: 0 }}
                      >
                        {linkLabel(url)}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

export default ActivityTypeCard
