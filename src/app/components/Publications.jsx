'use client'
import React, { useEffect, useState } from 'react'
import { publicationsAbout, publicationsMention } from '@/data/publications'

const Publications = () => {
  const [displays, setDisplays] = useState([])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/api/prominent-displays', { cache: 'no-store' })
        const json = await res.json()
        if (!cancelled && json.success) setDisplays(Array.isArray(json.data) ? json.data : [])
      } catch (error) {
        console.error('Failed to load prominent displays', error)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="w-full py-12">
      <h2 className="!text-[3em] md:!text-[4em] text-white mb-4">Publications</h2>
      <p className="text-white/80 max-w-2xl mb-10">
        Scholarly articles and resources about COESSING, plus publications that mention the school.
      </p>

      <div className="flex flex-col gap-10">
        <div>
          <h3 className="text-xl md:text-2xl text-white mb-4">Primarily about COESSING</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {publicationsAbout.map((item) => (
              <a
                key={item.link}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-white/20 bg-white/5 backdrop-blur-sm p-4 hover:bg-white/10 hover:border-white/40 transition-all"
              >
                <p className="text-white group-hover:text-secondary_color transition-colors leading-snug">
                  {item.title}
                </p>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl md:text-2xl text-white mb-4">Publications that mention COESSING</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {publicationsMention.map((item) => (
              <a
                key={item.link}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-white/20 bg-white/5 backdrop-blur-sm p-4 hover:bg-white/10 hover:border-white/40 transition-all"
              >
                <p className="text-white group-hover:text-secondary_color transition-colors leading-snug">
                  {item.title}
                </p>
              </a>
            ))}
          </div>
        </div>

        {displays.length > 0 && (
          <div>
            <h3 className="text-xl md:text-2xl text-white mb-4">Prominent Displays and Presentation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {displays.map((item) => (
                <div
                  key={item.id}
                  className="border border-white/20 bg-white/5 backdrop-blur-sm p-4"
                >
                  <p className="text-white leading-snug">{item.title}</p>
                  {(item.files?.length > 0 || item.link) && (
                    <div className="mt-3 flex flex-col gap-2">
                      {item.files?.map((file) => {
                        const image = (file.mimeType || '').startsWith('image/')
                        return (
                          <a
                            key={file.url}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-secondary_color hover:underline break-all"
                          >
                            {image ? (
                              <img
                                src={file.url}
                                alt={item.title}
                                className="mb-2 max-h-40 w-full object-cover"
                              />
                            ) : null}
                            {file.fileName || 'Open file'}
                          </a>
                        )
                      })}
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-secondary_color hover:underline break-all"
                        >
                          {item.link.replace(/^https?:\/\//, '')}
                        </a>
                      ) : null}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Publications
