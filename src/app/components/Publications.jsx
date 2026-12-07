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
    <>
      <section className="w-full">
        <h2 className="!text-[2em] md:!text-[3em] leading-none text-white mb-3">Publications</h2>
        <p className="text-white/70 text-sm md:text-base max-w-2xl mb-8">
          Scholarly articles and resources about COESSING, plus publications that mention the school.
        </p>

        <div className="flex flex-col gap-12 md:gap-16">
          <div>
            <h3 className="text-lg md:text-xl text-white/90 mb-5">Primarily about COESSING</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicationsAbout.map((item) => (
                <a
                  key={item.link}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group border border-white/20 bg-white/5 backdrop-blur-sm p-4 md:p-5 hover:bg-white/10 hover:border-white/40 transition-all"
                >
                  <p className="text-white group-hover:text-secondary_color transition-colors leading-snug text-sm md:text-base">
                    {item.title}
                  </p>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg md:text-xl text-white/90 mb-5">Publications that mention COESSING</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {publicationsMention.map((item) => (
                <a
                  key={item.link}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group border border-white/20 bg-white/5 backdrop-blur-sm p-4 md:p-5 hover:bg-white/10 hover:border-white/40 transition-all"
                >
                  <p className="text-white group-hover:text-secondary_color transition-colors leading-snug text-sm md:text-base">
                    {item.title}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {displays.length > 0 && (
        <section className="w-full">
          <h2 className="!text-[2em] md:!text-[3em] leading-none text-white mb-3">
            Prominent Displays and Presentation
          </h2>
          <p className="text-white/70 text-sm md:text-base max-w-2xl mb-8">
            Featured displays and presentations from COESSING programs and partners.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {displays.map((item) => (
              <div
                key={item.id}
                className="border border-white/20 bg-white/5 backdrop-blur-sm p-4 md:p-5"
              >
                <p className="text-white leading-snug text-sm md:text-base">{item.title}</p>
                {(item.files?.length > 0 || item.link) && (
                  <div className="mt-4 flex flex-col gap-3">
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
        </section>
      )}
    </>
  )
}

export default Publications
