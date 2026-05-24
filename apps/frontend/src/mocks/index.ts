/**
 * Demo mode installer.
 *
 * When enabled, every network call the app makes (axios + window.fetch) is
 * served from the in-memory dataset instead of hitting a real backend. This is
 * what lets the platform run as a fully working demo on a static host (Vercel)
 * with no server, database, Redis, Ollama or OR-Tools.
 *
 * Toggle: set VITE_DEMO_MODE=false to disable (e.g. when a real backend exists).
 * Default is ON.
 */
import type { AxiosAdapter } from 'axios'
import { handleMockRequest } from './router'

export const DEMO_MODE: boolean =
  (((import.meta as any).env?.VITE_DEMO_MODE ?? 'true') as string).toString().toLowerCase() !== 'false'

// Small artificial latency so loading states / spinners feel real on camera.
const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms))

function parseBody(data: any): any {
  if (data == null) return undefined
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return data }
  }
  // FormData (uploads) — not parsed; the router only needs to acknowledge it.
  if (typeof FormData !== 'undefined' && data instanceof FormData) return {}
  return data
}

/** Axios adapter that resolves requests from the mock router. */
export const mockAxiosAdapter: AxiosAdapter = async (config: any) => {
  await delay()
  const url = `${config.baseURL || ''}${config.url || ''}`
  const method = (config.method || 'get').toUpperCase()
  const body = parseBody(config.data)
  const params = config.params || {}
  const headers = config.headers || {}

  const { status, data } = handleMockRequest(method, url, body, params, headers)

  const response = {
    data,
    status,
    statusText: status < 400 ? 'OK' : 'Error',
    headers: {},
    config,
    request: {},
  }

  if (status >= 400) {
    const err: any = new Error(`Request failed with status ${status}`)
    err.config = config
    err.response = response
    err.isAxiosError = true
    throw err
  }
  return response as any
}

/** Attach the mock adapter to an axios instance (no-op when demo mode is off). */
export function installAxiosMock(instance: { defaults: any }): void {
  if (!DEMO_MODE) return
  instance.defaults.adapter = mockAxiosAdapter
}

/** Override window.fetch for raw fetch() calls (login, register, availability …). */
function installFetchMock(): void {
  if (typeof window === 'undefined' || !DEMO_MODE) return
  const original = window.fetch?.bind(window)

  window.fetch = (async (input: any, init?: any) => {
    const url: string = typeof input === 'string' ? input : input?.url || ''
    if (!url.includes('/api/v1')) {
      return original ? original(input, init) : Promise.reject(new Error('fetch unavailable'))
    }
    await delay()
    const method = (init?.method || (typeof input !== 'string' ? input?.method : 'GET') || 'GET').toUpperCase()
    let body: any = init?.body
    if (typeof body === 'string') { try { body = JSON.parse(body) } catch { /* keep */ } }
    const headers = init?.headers || (typeof input !== 'string' ? input?.headers : {}) || {}

    const { status, data } = handleMockRequest(method, url, body, {}, headers)
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }) as typeof window.fetch
}

let installed = false
/** Install all demo interceptors. Safe to call multiple times. */
export function installMocks(): void {
  if (installed || !DEMO_MODE) return
  installed = true
  installFetchMock()
  if (typeof console !== 'undefined') {
    // eslint-disable-next-line no-console
    console.info('%c HITU DEMO MODE ', 'background:#C8A95B;color:#020817;font-weight:bold;border-radius:4px', 'Running on in-memory data (no backend).')
  }
}
