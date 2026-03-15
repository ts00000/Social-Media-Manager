import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Brand } from '@/types'

export async function GET() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('brand')
    .select('*')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  const supabase = createClient()

  let body: Partial<Brand>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { data: existing, error: fetchError } = await supabase
    .from('brand')
    .select('id')
    .single()

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  const { data, error } = await supabase
    .from('brand')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', existing.id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
