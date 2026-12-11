// Identidade leve (quem sou eu no grupo) + senha opcional de edição.
import { createHash } from 'node:crypto'
import { cookies } from 'next/headers'
import { readHub } from './store'

export const MEMBER_COOKIE = 'glhub_member'
export const PASS_COOKIE = 'glhub_pass'

export function passHash(pass: string) {
  return createHash('sha256').update(`glhub:${pass}`).digest('hex')
}

export function passcodeRequired() {
  return !!process.env.HUB_PASSCODE
}

export async function canEdit(): Promise<boolean> {
  const pass = process.env.HUB_PASSCODE
  if (!pass) return true
  const jar = await cookies()
  return jar.get(PASS_COOKIE)?.value === passHash(pass)
}

export async function currentMemberId(): Promise<string | null> {
  const jar = await cookies()
  const id = jar.get(MEMBER_COOKIE)?.value
  if (!id) return null
  const hub = await readHub()
  return hub.members.some((m) => m.id === id) ? id : null
}
