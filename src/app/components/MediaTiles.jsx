'use client'
import React, { useState } from 'react'
import Image from 'next/image'
import ImageModal from './ImageModal'

export function isVideoMedia(item) {
  const mime = item?.mimeType || ''
  const url = item?.url || ''
  return mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(url)
}

const MediaTiles = ({ items = [] }) => {
  const [modal, setModal] = useState(null)
  if (!items.length) return null

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {items.map((item, index) => {
          if (isVideoMedia(item)) {
            return (
              <video
                key={`${item.url}-${index}`}
                src={item.url}
                controls
                playsInline
                preload="metadata"
                className="aspect-square w-full bg-black object-cover"
              />
            )
          }

          return (
            <div
              key={`${item.url}-${index}`}
              role="button"
              tabIndex={0}
              onClick={() => setModal(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setModal(item)
                }
              }}
              className="relative aspect-square overflow-hidden cursor-pointer"
            >
              <Image
                src={item.url}
                alt={item.fileName || `Gallery image ${index + 1}`}
                fill
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="object-cover"
              />
            </div>
          )
        })}
      </div>
      <ImageModal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        imageUrl={modal?.url || ''}
        imageAlt={modal?.fileName || 'Gallery image'}
      />
    </>
  )
}

export default MediaTiles
