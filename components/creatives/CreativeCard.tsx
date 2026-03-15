'use client'

import Image from 'next/image'
import type { Creative } from '@/types'
import { Spinner } from '@/components/ui/Spinner'

interface CreativeCardProps {
  creative: Creative
  onClick: () => void
}

export function CreativeCard({ creative, onClick }: CreativeCardProps) {
  if (creative.status === 'generating') {
    return (
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="aspect-square bg-gray-100 animate-pulse flex items-center justify-center">
          <div className="text-center">
            <Spinner size="lg" className="mx-auto mb-2" />
            <p className="text-xs text-gray-400">Generating...</p>
          </div>
        </div>
        <div className="p-3 space-y-2">
          <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
          <div className="h-3 bg-gray-200 rounded animate-pulse w-full" />
          <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
        </div>
      </div>
    )
  }

  if (creative.status === 'failed') {
    return (
      <div className="bg-white border border-red-200 rounded-xl overflow-hidden">
        <div className="aspect-square bg-red-50 flex items-center justify-center">
          <div className="text-center">
            <svg className="mx-auto w-8 h-8 text-red-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-xs text-red-400">Generation failed</p>
          </div>
        </div>
        <div className="p-3">
          <p className="text-xs text-red-500">This creative could not be generated</p>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-md transition-all text-left w-full group"
    >
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {creative.public_url ? (
          <Image
            src={creative.public_url}
            alt={creative.headline ?? 'Creative'}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-3">
        {creative.headline && (
          <p className="text-sm font-semibold text-gray-900 line-clamp-1">{creative.headline}</p>
        )}
        {creative.body_copy && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{creative.body_copy}</p>
        )}
        {creative.cta && (
          <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">
            {creative.cta}
          </span>
        )}
      </div>
    </button>
  )
}
