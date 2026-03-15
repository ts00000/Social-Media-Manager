'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { Creative } from '@/types'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { exportCreativePNG, exportCreativePDF } from '@/lib/export/exportCreative'

interface CreativeEditorProps {
  creative: Creative
  onClose: () => void
  onUpdate: (updated: Creative) => void
}

export function CreativeEditor({ creative, onClose, onUpdate }: CreativeEditorProps) {
  const [headline, setHeadline] = useState(creative.headline ?? '')
  const [bodyCopy, setBodyCopy] = useState(creative.body_copy ?? '')
  const [cta, setCta] = useState(creative.cta ?? '')
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null)
  const [regenerating, setRegenerating] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/creatives/${creative.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline, body_copy: bodyCopy, cta }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to save')
      }
      const updated = await res.json()
      onUpdate(updated)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function handleExport(format: 'png' | 'pdf') {
    setExporting(format)
    try {
      const filename = `${headline.slice(0, 30).replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}`
      if (format === 'png') {
        await exportCreativePNG('creative-preview', filename)
      } else {
        await exportCreativePDF('creative-preview', filename)
      }
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setExporting(null)
    }
  }

  async function handleRegenerate() {
    setRegenerating(true)
    try {
      // Re-run generation for just this creative's campaign with count=1 would create a new one
      // For single creative regeneration, we update the image via calling generate again
      alert('Regeneration creates new creatives. Use Generate Ideas in the sidebar to add more.')
    } finally {
      setRegenerating(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Edit Creative" size="xl">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <div
            id="creative-preview"
            className="relative bg-gray-100 rounded-lg overflow-hidden aspect-square"
          >
            {creative.public_url ? (
              <Image
                src={creative.public_url}
                alt={headline}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-300">
                No image
              </div>
            )}
            {headline && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-white font-bold text-lg leading-tight">{headline}</p>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-3">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => handleExport('png')}
              disabled={exporting !== null}
            >
              {exporting === 'png' ? <Spinner size="sm" /> : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              )}
              Export PNG
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => handleExport('pdf')}
              disabled={exporting !== null}
            >
              {exporting === 'pdf' ? <Spinner size="sm" /> : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              )}
              Export PDF
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
            <p className="text-xs text-gray-400 mt-1">{headline.split(' ').filter(Boolean).length}/8 words</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Body copy</label>
            <textarea
              value={bodyCopy}
              onChange={(e) => setBodyCopy(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">{bodyCopy.split(' ').filter(Boolean).length}/30 words</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CTA</label>
            <input
              type="text"
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
            <p className="text-xs text-gray-400 mt-1">{cta.split(' ').filter(Boolean).length}/4 words</p>
          </div>

          <div className="pt-2 space-y-2">
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
            <Button
              variant="ghost"
              onClick={handleRegenerate}
              disabled={regenerating}
              className="w-full"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Regenerate Image
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
