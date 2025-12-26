import crypto from 'node:crypto'

import { supabase } from './supabase'

class PinServiceError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.name = 'PinServiceError'
    this.status = status
  }
}

export async function verifyPin(pin) {
  if (!pin || typeof pin !== 'string') {
    throw new PinServiceError('PIN is required and must be a string', 400)
  }

  const { data, error } = await supabase
    .from('pins')
    .select('id, pin, expires_at, user_id, active')
    .eq('pin', pin)
    .limit(1)
    .maybeSingle()

  if (error && error.code !== 'PGRST116') {
    throw new PinServiceError('Failed to query PIN data', 500)
  }

  if (!data) {
    throw new PinServiceError('Invalid or expired PIN', 404)
  }

  if (!data.active) {
    throw new PinServiceError('PIN has been deactivated', 404)
  }

  const now = new Date()
  const expiresAt = new Date(data.expires_at)

  if (Number.isNaN(expiresAt.getTime())) {
    throw new PinServiceError('Stored PIN has an invalid expiry timestamp', 500)
  }

  if (now > expiresAt) {
    await supabase
      .from('pins')
      .update({ active: false })
      .eq('id', data.id)

    throw new PinServiceError('PIN has expired', 404)
  }

  return {
    pin: data.pin,
    expiresAt: data.expires_at,
    userId: data.user_id ?? null,
  }
}

function generatePinCandidate() {
  return crypto.randomBytes(4).toString('hex').toUpperCase()
}

export async function createPin({ userId = null, expiresInMinutes = 30 } = {}) {
  if (typeof expiresInMinutes !== 'number' || Number.isNaN(expiresInMinutes)) {
    throw new PinServiceError('expiresInMinutes must be a number', 400)
  }

  if (expiresInMinutes < 1 || expiresInMinutes > 1440) {
    throw new PinServiceError('expiresInMinutes must be between 1 and 1440', 400)
  }

  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000)

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const pin = generatePinCandidate()

    const { data, error } = await supabase
      .from('pins')
      .insert({
        pin,
        user_id: userId,
        expires_at: expiresAt.toISOString(),
        active: true,
      })
      .select('pin, expires_at, user_id')
      .single()

    if (!error && data) {
      return {
        pin: data.pin,
        expiresAt: data.expires_at,
        userId: data.user_id ?? null,
      }
    }

    // Unique constraint violation => try new PIN
    if (error?.code !== '23505') {
      throw new PinServiceError('Failed to create PIN', 500)
    }
  }

  throw new PinServiceError('Failed to generate a unique PIN', 500)
}

export { PinServiceError }
