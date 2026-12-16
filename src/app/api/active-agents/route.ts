import { NextResponse } from 'next/server'
import { getActiveAgents } from '@/lib/agent-metrics'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  const sample = await getActiveAgents()
  return NextResponse.json(sample, {
    headers: {
      'Cache-Control': 'no-store, no-cache, max-age=0, must-revalidate',
    },
  })
}
