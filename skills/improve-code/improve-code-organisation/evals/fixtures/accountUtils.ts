export interface RawAccount {
  id: string
  first: string
  last: string
  status: 'A' | 'S' | 'C'
  closedAt: string | null
  bal: number
}

export interface Account {
  id: string
  name: string
  balance: number
}

export function processData(data: RawAccount[]): Account[] {
  const temp: Account[] = []
  for (const item of data) {
    const flag = item.status === 'A' && !item.closedAt
    if (!flag) continue
    const info = { id: item.id, name: `${item.first} ${item.last}`.trim(), balance: doIt(item.bal) }
    temp.push(info)
  }
  return temp
}

export function handle(acc: Account) {
  return acc.balance < 0
}

function doIt(x: number) {
  return x / 100
}
