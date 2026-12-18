import { refreshSession } from './authApi'

export interface SessionTimeoutOptions {
  idleLimitMs: number
  warningLeadMs: number
  onWarn: (msRemaining: number) => void
  onExpire: () => void
}

export function createSessionTimeout(options: SessionTimeoutOptions) {
  let lastActivityAt = Date.now()
  let warnTimer: ReturnType<typeof setTimeout> | undefined
  let expireTimer: ReturnType<typeof setTimeout> | undefined

  function scheduleTimers() {
    clearTimers()
    const warnInMs = options.idleLimitMs - options.warningLeadMs
    warnTimer = setTimeout(() => options.onWarn(options.warningLeadMs), warnInMs)
    expireTimer = setTimeout(options.onExpire, options.idleLimitMs)
  }

  function clearTimers() {
    if (warnTimer) clearTimeout(warnTimer)
    if (expireTimer) clearTimeout(expireTimer)
  }

  function recordActivity() {
    lastActivityAt = Date.now()
    scheduleTimers()
  }

  async function extendSession() {
    await refreshSession()
    recordActivity()
  }

  function msSinceActivity() {
    return Date.now() - lastActivityAt
  }

  scheduleTimers()

  return { recordActivity, extendSession, msSinceActivity, stop: clearTimers }
}
