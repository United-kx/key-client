import { NextResponse } from 'next/server'

const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
  ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['*']

function resolveOrigin(request) {
  const requestOrigin = request.headers.get('origin')

  if (allowedOrigins.includes('*')) {
    return requestOrigin ?? '*'
  }

  if (!requestOrigin) {
    return null
  }

  return allowedOrigins.includes(requestOrigin) ? requestOrigin : null
}

function buildCorsHeaders(origin) {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  })

  const value = origin ?? '*'
  headers.set('Access-Control-Allow-Origin', value)
  headers.set('Vary', 'Origin')

  return headers
}

export function corsJson(request, body, init = {}) {
  const origin = resolveOrigin(request)

  if (origin === null) {
    return NextResponse.json({ ok: false, reason: 'Origin not allowed' }, { status: 403 })
  }

  const headers = new Headers(init.headers)
  const corsHeaders = buildCorsHeaders(origin)
  corsHeaders.forEach((value, key) => {
    headers.set(key, value)
  })

  return NextResponse.json(body, { ...init, headers })
}

export function handleOptions(request) {
  const origin = resolveOrigin(request)

  if (origin === null) {
    return new NextResponse(null, { status: 403 })
  }

  const headers = buildCorsHeaders(origin)
  headers.set('Access-Control-Max-Age', '86400')

  return new NextResponse(null, {
    status: 204,
    headers,
  })
}
