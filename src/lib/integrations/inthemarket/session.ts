import type { InthemarketCredentials, InthemarketSession } from './types'

const LOGIN_URL = 'https://inthemarket.co.kr/subAdmin/index.php'
const SESSION_TTL_MS = 30 * 60 * 1000 // 30 minutes

// In-memory session cache (per-instance cache in serverless)
const sessionCache = new Map<string, InthemarketSession>()

export async function getSession(
  credentials: InthemarketCredentials,
): Promise<InthemarketSession> {
  const cacheKey = credentials.username
  const cached = sessionCache.get(cacheKey)

  if (cached && cached.expiresAt > Date.now()) {
    return cached
  }

  const session = await login(credentials)
  sessionCache.set(cacheKey, session)
  return session
}

export function invalidateSession(username: string): void {
  sessionCache.delete(username)
}

async function login(
  credentials: InthemarketCredentials,
): Promise<InthemarketSession> {
  const formData = new URLSearchParams({
    mode: 'login_proc',
    admin_id: credentials.username,
    admin_pw: credentials.password,
  })

  const response = await fetch(LOGIN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    body: formData.toString(),
    redirect: 'manual',
  })

  if (response.status !== 302 && response.status !== 200) {
    throw new Error(`Login failed with status ${response.status}`)
  }

  const setCookieHeaders =
    (response.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.() ?? []
  const cookies = parseCookies(setCookieHeaders)

  if (!cookies['PHPSESSID']) {
    throw new Error(
      'Login failed: PHPSESSID not found in response cookies',
    )
  }

  return {
    cookies,
    expiresAt: Date.now() + SESSION_TTL_MS,
  }
}

export function buildCookieHeader(session: InthemarketSession): string {
  return Object.entries(session.cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ')
}

function parseCookies(setCookieHeaders: string[]): Record<string, string> {
  const cookies: Record<string, string> = {}
  for (const header of setCookieHeaders) {
    const [nameValue] = header.split(';')
    const [name, value] = (nameValue ?? '').split('=')
    if (name && value) {
      cookies[name.trim()] = value.trim()
    }
  }
  return cookies
}

export async function fetchWithSession(
  url: string,
  session: InthemarketSession,
  options?: RequestInit,
): Promise<Response> {
  const cookieHeader = buildCookieHeader(session)
  return fetch(url, {
    ...options,
    headers: {
      ...(options?.headers as Record<string, string> | undefined),
      Cookie: cookieHeader,
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      Referer: 'https://inthemarket.co.kr/subAdmin/',
    },
  })
}
