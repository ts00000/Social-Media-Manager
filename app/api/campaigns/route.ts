import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Platform, AspectRatio } from '@/types'

export async function GET() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createClient()

  let body: { title: string; brief: string; platform: Platform; aspect_ratio: AspectRatio }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { title, brief, platform, aspect_ratio } = body

  if (!title || !brief || !platform || !aspect_ratio) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('campaigns')
    .insert({ title, brief, platform, aspect_ratio })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
