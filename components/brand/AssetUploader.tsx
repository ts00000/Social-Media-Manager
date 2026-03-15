'use client'

import { useState, useRef } from 'react'
import type { BrandAsset, AssetType } from '@/types'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'

interface AssetUploaderProps {
  type: AssetType
  onClose: () => void
  onUploaded: (asset: BrandAsset) => void
}

const acceptMap: Record<AssetType, string> = {
  logo: '.png,.svg',
  font: '.ttf,.otf,.woff,.woff2',
  headshot: '.png,.jpg,.jpeg',
  reference_post: '.png,.jpg,.jpeg',
}

const maxSizeMap: Record<AssetType, number> = {
  logo: 5 * 1024 * 1024,
  font: 10 * 1024 * 1024,
  headshot: 10 * 1024 * 1024,
  reference_post: 10 * 1024 * 1024,
}

const titleMap: Record<AssetType, string> = {
  logo: 'Logo',
  font: 'Font',
  headshot: 'Headshot',
  reference_post: 'Reference Post',
}

export function AssetUploader({ type, onClose, onUploaded }: AssetUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')
  const [metadata, setMetadata] = useState<Record<string, string>>({})
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileSelect(selectedFile: File) {
    if (selectedFile.size > maxSizeMap[type]) {
      alert(`File too large. Max size is ${maxSizeMap[type] / 1024 / 1024}MB`)
      return
    }
    setFile(selectedFile)
    if (!name) setName(selectedFile.name.replace(/\.[^.]+$/, ''))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) handleFileSelect(dropped)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !name) return
    setUploading(true)

    try {
      const formData = new FormData()
      formData.set('file', file)
      formData.set('type', type)
      formData.set('name', name)
      formData.set('metadata', JSON.stringify(metadata))

      const res = await fetch('/api/assets', { method: 'POST', body: formData })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Upload failed')
      }
      const asset = await res.json()
      onUploaded(asset)
    } catch (err) {
      console.error(err)
      alert(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={`Upload ${titleMap[type]}`} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            dragOver ? 'border-gray-900 bg-gray-50' : 'border-gray-300 hover:border-gray-400'
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptMap[type]}
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f) }}
          />
          {file ? (
            <div>
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
            </div>
          ) : (
            <div>
              <svg className="mx-auto w-10 h-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <p className="text-sm text-gray-600">Drop file here or <span className="underline">browse</span></p>
              <p className="text-xs text-gray-400 mt-1">{acceptMap[type]} · Max {maxSizeMap[type] / 1024 / 1024}MB</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        {type === 'headshot' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Person name</label>
              <input
                type="text"
                value={metadata.person_name ?? ''}
                onChange={(e) => setMetadata((m) => ({ ...m, person_name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input
                type="text"
                value={metadata.role ?? ''}
                onChange={(e) => setMetadata((m) => ({ ...m, role: e.target.value }))}
                placeholder="CEO"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </>
        )}

        {type === 'reference_post' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
              <select
                value={metadata.platform ?? ''}
                onChange={(e) => setMetadata((m) => ({ ...m, platform: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                <option value="">Select platform</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="linkedin">LinkedIn</option>
                <option value="twitter">Twitter</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Caption (optional)</label>
              <textarea
                value={metadata.caption ?? ''}
                onChange={(e) => setMetadata((m) => ({ ...m, caption: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
              />
            </div>
          </>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={uploading || !file || !name}>
            {uploading ? <><Spinner size="sm" /> Uploading...</> : 'Upload'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
