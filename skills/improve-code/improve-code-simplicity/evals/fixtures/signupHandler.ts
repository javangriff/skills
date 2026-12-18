import { createAccount } from './accountsApi'
import { showToast } from './toast'

export interface SignupRequest {
  email: string
  password: string
}

export function isValidSignup(body: unknown): body is SignupRequest {
  if (typeof body !== 'object' || body === null) return false
  const { email, password } = body as Record<string, unknown>
  return typeof email === 'string' && email.includes('@') && typeof password === 'string' && password.length >= 12
}

export async function handleSignup(body: unknown) {
  if (!isValidSignup(body)) {
    showToast('Enter a valid email and a password of at least 12 characters.')
    return
  }
  try {
    await createAccount(body.email, body.password)
    showToast('Account created.')
  } catch {
    showToast('We could not create your account. Try again in a moment.')
  }
}
