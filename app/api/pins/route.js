import { NextResponse } from 'next/server'

import { PinServiceError, createPin } from '@/lib/pin-service'

function extractBearerToken(request) {
  const value = request.headers.get('authorization')
  if (!value?.startsWith('Bearer ')) return null
  return value.slice('Bearer '.length)
}

export async function POST(request) {
  const expectedToken = process.env.API_BEARER_TOKEN

  try {
    if (!expectedToken) {
      throw new PinServiceError('API bearer token is not configured', 500)
    }

    const incomingToken = extractBearerToken(request)
    if (!incomingToken || incomingToken !== expectedToken) {
      return NextResponse.json(
        { ok: false, reason: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const record = await createPin(body)

    return NextResponse.json({
      ok: true,
      pin: record.pin,
      expiresAt: record.expiresAt,
      userId: record.userId,
    })
  } catch (error) {
    if (error instanceof PinServiceError) {
      return NextResponse.json(
        { ok: false, reason: error.message },
        { status: error.status }
      )
    }

    console.error('PIN creation error:', error)
    return NextResponse.json(
      { ok: false, reason: 'Internal server error' },
      { status: 500 }
    )
  }
}
