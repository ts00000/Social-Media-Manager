import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'
import type { AssetType } from '@/types'

export async function GET(request: Request) {
  const supabase = createClient()
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') as AssetType | null

  let query = supabase.from('brand_assets').select('*').order('created_at', { ascending: false })

  if (type) {
    query = query.eq('type', type)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createClient()
  const serviceSupabase = createServiceClient()

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const file = formData.get('file') as File | null
  const type = formData.get('type') as AssetType | null
  const name = formData.get('name') as string | null
  const metadataRaw = formData.get('metadata') as string | null

  if (!file || !type || !name) {
    return NextResponse.json({ error: 'Missing required fields: file, type, name' }, { status: 400 })
  }

  const validTypes: AssetType[] = ['logo', 'font', 'headshot', 'reference_post']
  if (!validTypes.includes(type)) {
    return NextResponse.json({ error: 'Invalid asset type' }, { status: 400 })
  }

  let metadata: Record<string, string> = {}
  if (metadataRaw) {
    try {
      metadata = JSON.parse(metadataRaw)
    } catch {
      return NextResponse.json({ error: 'Invalid metadata JSON' }, { status: 400 })
    }
  }

  const folderMap: Record<AssetType, string> = {
    logo: 'logos',
    font: 'fonts',
    headshot: 'headshots',
    reference_post: 'reference-posts',
  }

  const ext = file.name.split('.').pop() ?? 'bin'
  const uuid = randomUUID()
  const storagePath = `${folderMap[type]}/${uuid}.${ext}`

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const { error: uploadError } = await serviceSupabase.storage
    .from('brand-assets')
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 })
  }

  const { data: signedUrlData, error: signedUrlError } = await serviceSupabase.storage
    .from('brand-assets')
    .createSignedUrl(storagePath, 60 * 60 * 24 * 365) // 1 year

  if (signedUrlError || !signedUrlData) {
    return NextResponse.json({ error: 'Failed to generate signed URL' }, { status: 500 })
  }

  const { data, error: dbError } = await supabase
    .from('brand_assets')
    .insert({
      type,
      name,
      storage_path: storagePath,
      public_url: signedUrlData.signedUrl,
      metadata,
    })
    .select()
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
