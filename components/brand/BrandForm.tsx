'use client'

import { useState } from 'react'
import type { Brand } from '@/types'
import { Button } from '@/components/ui/Button'

interface BrandFormProps {
  brand: Brand
  onSave: (updated: Brand) => void
}

export function BrandForm({ brand, onSave }: BrandFormProps) {
  const [values, setValues] = useState<Brand>(brand)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleChange(field: keyof Brand, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/brand', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to save')
      }
      const updated = await res.json()
      onSave(updated)
      setSaved(true)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Failed to save brand')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Brand name</label>
        <input
          type="text"
          value={values.name}
          onChange={(e) => handleChange('name', e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
        <input
          type="url"
          value={values.website_url ?? ''}
          onChange={(e) => handleChange('website_url', e.target.value)}
          placeholder="https://example.com"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Primary colour</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={values.primary_color}
              onChange={(e) => handleChange('primary_color', e.target.value)}
              className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={values.primary_color}
              onChange={(e) => handleChange('primary_color', e.target.value)}
              maxLength={7}
              className="flex-1 px-2 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 font-mono"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Secondary colour</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={values.secondary_color}
              onChange={(e) => handleChange('secondary_color', e.target.value)}
              className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={values.secondary_color}
              onChange={(e) => handleChange('secondary_color', e.target.value)}
              maxLength={7}
              className="flex-1 px-2 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 font-mono"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Accent colour</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={values.accent_color}
              onChange={(e) => handleChange('accent_color', e.target.value)}
              className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
            />
            <input
              type="text"
              value={values.accent_color}
              onChange={(e) => handleChange('accent_color', e.target.value)}
              maxLength={7}
              className="flex-1 px-2 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 font-mono"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Primary font</label>
          <input
            type="text"
            value={values.primary_font}
            onChange={(e) => handleChange('primary_font', e.target.value)}
            placeholder="Inter"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Secondary font</label>
          <input
            type="text"
            value={values.secondary_font ?? ''}
            onChange={(e) => handleChange('secondary_font', e.target.value)}
            placeholder="Georgia"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Brand voice</label>
        <textarea
          value={values.brand_voice ?? ''}
          onChange={(e) => handleChange('brand_voice', e.target.value)}
          rows={3}
          placeholder="Authoritative but approachable. We speak directly to professionals..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Messaging pillars</label>
        <textarea
          value={values.messaging_pillars ?? ''}
          onChange={(e) => handleChange('messaging_pillars', e.target.value)}
          rows={4}
          placeholder="• Innovation — we lead with technology&#10;• Trust — built on decades of expertise&#10;• Results — measurable outcomes for clients"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
        />
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving...' : saved ? 'Saved!' : 'Save brand'}
      </Button>
    </form>
  )
}
