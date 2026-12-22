import { m } from '@/paraglide/messages'

export function guestbookAuthorName(id: string, name: string) {
  // Account names are user content, even when they resemble a generated visitor label.
  const visitor = /^visitor:(\d+)$/.exec(id)?.[1]
  return visitor ? `${m.account_guest_visitor()} #${visitor.padStart(4, '0')}` : name
}
