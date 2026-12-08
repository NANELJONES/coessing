'use client'
import React from 'react'
import Publications from '@/app/components/Publications'

const Page = () => {
  return (
    <div className="min-h-screen w-full px-2 md:px-6 lg:px-8 py-8 bg-gradient-to-b from-primary_color to-[#103F56]">
      <div className="w-full gap-6 flex flex-col lg:grid lg:grid-cols-4">
        <div className="lg:sticky top-0 lg:h-screen flex flex-col border-b lg:border-b-0 lg:border-r border-white justify-between items-start lg:col-span-1 pb-6 lg:pb-0 gap-6">
          <div>
            <h1 className="text-white !text-[2em] sm:!text-[2.5em] md:!text-[3em] leading-none">Knowledge</h1>
            <h1 className="text-white !text-[2.2em] sm:!text-[2.8em] md:!text-[4.5em] leading-none">Hub</h1>
          </div>
          <p className="text-white/80 text-sm max-w-sm">
            Publications, presentations, and resources from COESSING and the broader ocean science community.
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-[4em] md:gap-[5em] pb-10">
          <Publications />
        </div>
      </div>
    </div>
  )
}

export default Page
