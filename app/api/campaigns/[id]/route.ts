import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { CampaignStatus } from '@/types'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()

  const { data: campaign, error: campaignError } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', params.id)
    .single()

  if (campaignError) {
    return NextResponse.json({ error: campaignError.message }, { status: 404 })
  }

  const { data: creatives, error: creativesError } = await supabase
    .from('creatives')
    .select('*')
    .eq('campaign_id', params.id)
    .order('created_at', { ascending: true })

  if (creativesError) {
    return NextResponse.json({ error: creativesError.message }, { status: 500 })
  }

  return NextResponse.json({ ...campaign, creatives: creatives ?? [] })
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()

  let body: { title?: string; brief?: string; status?: CampaignStatus }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('campaigns')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()

  const { error } = await supabase
    .from('campaigns')
    .delete()
    .eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
