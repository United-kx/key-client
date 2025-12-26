import { NextResponse } from 'next/server'

import { PinServiceError, verifyPin } from '@/lib/pin-service'
import { corsJson, handleOptions } from '@/lib/cors'

export function OPTIONS(request) {
  return handleOptions(request)
}

export async function POST(request) {
  try {
    const { pin } = await request.json()
    const record = await verifyPin(pin)

    return corsJson(request, {
      ok: true,
      pin: record.pin,
      expiresAt: record.expiresAt,
      userId: record.userId,
    })
  } catch (error) {
    if (error instanceof PinServiceError) {
      return corsJson(
        request,
        { ok: false, reason: error.message },
        { status: error.status }
      )
    }

    console.error('PIN verification error:', error)
    return corsJson(
      request,
      { ok: false, reason: 'Internal server error' },
      { status: 500 }
    )
  }
}
