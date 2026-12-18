import { notifyUser } from './notifyUser'

export async function completeSignup(userId: string) {
  await notifyUser(userId, 'Welcome aboard! Your account is ready.')
}

export async function resendWelcome(userId: string) {
  await notifyUser(userId, 'Here is your welcome message again.')
}
