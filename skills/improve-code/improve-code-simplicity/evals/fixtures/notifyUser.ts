import { sendEmail } from './email'

type Channel = 'email'

interface NotifyOptions {
  channel?: Channel
  retries?: number
  priority?: 'low' | 'high'
}

const senders: Record<Channel, (to: string, message: string) => Promise<void>> = {
  email: sendEmail,
}

export async function notifyUser(userId: string, message: string, options: NotifyOptions = {}) {
  const send = senders[options.channel ?? 'email']
  const attempts = options.retries ?? 1
  for (let i = 0; i < attempts; i++) {
    try {
      await send(userId, message)
      return
    } catch (error) {
      if (i === attempts - 1) throw error
    }
  }
}
