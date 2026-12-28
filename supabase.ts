import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const fetchWithTimeout: typeof fetch = async (input, init) => {
  const controller = new AbortController()
  const requestSignal = init?.signal
  const propagateAbort = () => controller.abort(requestSignal?.reason)
  if (requestSignal?.aborted) propagateAbort()
  else requestSignal?.addEventListener('abort', propagateAbort, { once: true })
  const timeout = setTimeout(() => controller.abort(new DOMException('Request timed out.', 'TimeoutError')), 15000)
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timeout)
    requestSignal?.removeEventListener('abort', propagateAbort)
  }
}

export const supabase = url && anonKey
  ? createClient(url, anonKey, { global: { fetch: fetchWithTimeout } })
  : null
