import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import type { ExportFormat } from '@/types'

export async function POST(request: Request) {
  const supabase = createClient()
  const serviceSupabase = createServiceClient()

  let body: { creative_id: string; format: ExportFormat }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { creative_id, format } = body

  if (!creative_id || !format) {
    return NextResponse.json({ error: 'creative_id and format are required' }, { status: 400 })
  }

  const { data: creative, error: fetchError } = await supabase
    .from('creatives')
    .select('storage_path')
    .eq('id', creative_id)
    .single()

  if (fetchError || !creative?.storage_path) {
    return NextResponse.json({ error: 'Creative not found or has no image' }, { status: 404 })
  }

  const { data: fileData, error: downloadError } = await serviceSupabase.storage
    .from('generated-creatives')
    .download(creative.storage_path)

  if (downloadError || !fileData) {
    return NextResponse.json({ error: 'Failed to download image' }, { status: 500 })
  }

  const arrayBuffer = await fileData.arrayBuffer()

  const contentType = format === 'pdf' ? 'application/pdf' : 'image/png'
  const disposition = `attachment; filename="creative-${creative_id}.${format}"`

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': disposition,
    },
  })
}
