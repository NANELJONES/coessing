'use client'
import React, { useEffect, useState } from 'react'
import { HiX } from 'react-icons/hi'

const ImageModal = ({ isOpen, onClose, imageUrl, imageAlt }) => {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    setLoaded(false)
    setFailed(false)
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose, imageUrl])

  if (!isOpen || !imageUrl) return null

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={imageAlt || 'Image preview'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image"
        className="gallery-lightbox-close"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-black/55 text-white">
          <HiX className="h-6 w-6" />
        </span>
      </button>

      <div className="relative flex h-full w-full items-center justify-center px-4 py-4 pr-[4.5rem] md:pr-[5.5rem]">
        {!loaded && !failed && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          </div>
        )}
        {failed ? (
          <p className="text-white/80 text-sm">This image could not be loaded.</p>
        ) : (
          <img
            src={imageUrl}
            alt={imageAlt || ''}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            onClick={(event) => event.stopPropagation()}
            className={`max-h-full max-w-full object-contain transition-opacity duration-200 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
    </div>
  )
}

export default ImageModal
