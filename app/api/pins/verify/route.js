import { NextResponse } from 'next/server'

import { PinServiceError, verifyPin } from '@/lib/pin-service'

export async function POST(request) {
  try {
    const { pin } = await request.json()
    const record = await verifyPin(pin)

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

    console.error('PIN verification error:', error)
    return NextResponse.json(
      { ok: false, reason: 'Internal server error' },
      { status: 500 }
    )
  }
}
