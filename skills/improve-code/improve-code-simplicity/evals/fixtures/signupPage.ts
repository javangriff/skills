import { handleSignup } from './signupHandler'

export function onSignupSubmit(form: HTMLFormElement) {
  const data = Object.fromEntries(new FormData(form))
  return handleSignup(data)
}
